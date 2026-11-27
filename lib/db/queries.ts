import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, lte, or, sql } from "drizzle-orm";
import { getDb, schema as s } from "@/lib/db";
import { isSampleDataVisible } from "@/content/site";
import { WOO_SLUG_ALIASES, isWooCommerceConfigured, syncWooProducts } from "@/lib/woocommerce";
import type { ProductCardData } from "@/components/product/ProductCard";

let lastWooSyncAttemptMs = 0;
const WOO_SYNC_TTL_MS = 15 * 60_000; // 15 minutes (webhooks & admin sync invalidate immediately)

const CATALOG_CACHE_TTL_MS = 60_000; // 60 seconds in-memory L1 query cache
const queryCache = new Map<string, { expiresAt: number; value: unknown }>();

export function invalidateCatalogCache() {
  queryCache.clear();
}

async function withCatalogCache<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = queryCache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  const value = await loader();
  queryCache.set(key, { expiresAt: now + CATALOG_CACHE_TTL_MS, value });
  return value;
}

async function ensureWooCatalogLoaded() {
  if (!isWooCommerceConfigured()) return;
  const nowMs = Date.now();
  if (nowMs - lastWooSyncAttemptMs < WOO_SYNC_TTL_MS) return;
  lastWooSyncAttemptMs = nowMs;
  try {
    const db = await getDb();
    const [row] = await db
      .select({
        count: sql<number>`count(*)::int`,
        latestSync: sql<string | null>`max(${s.products.wooSyncedAt})`,
      })
      .from(s.products)
      .where(isNotNull(s.products.wooId));
    const count = row?.count ?? 0;
    const latestMs = row?.latestSync ? new Date(row.latestSync).getTime() : 0;

    if (count === 0) {
      // Initial empty catalog: wait once so first boot has products
      await syncWooProducts();
      invalidateCatalogCache();
    } else if (!latestMs || nowMs - latestMs > WOO_SYNC_TTL_MS) {
      // Stale catalog: refresh in the background without blocking visitor response
      void syncWooProducts()
        .then(() => {
          invalidateCatalogCache();
        })
        .catch(() => {});
    }
  } catch {
    // Offline or test environment: keep local catalog
  }
}

export type ShopFilter = {
  category?: string;
  format?: string; // ebook | course | tutorial | service | bundle
  level?: "beginner" | "intermediate" | "advanced";
  minPrice?: number;
  maxPrice?: number;
  pricing?: "all" | "free" | "paid";
  q?: string;
  sort?: "popular" | "newest" | "price-asc" | "price-desc";
  limit?: number;
  offset?: number;
};

function sampleVisibilityClause() {
  return isSampleDataVisible ? undefined : eq(s.products.isSample, false);
}

async function attachRatings(products: s.Product[]): Promise<ProductCardData[]> {
  if (products.length === 0) return [];
  const db = await getDb();
  const ids = products.map((p) => p.id);
  const rows = await db
    .select({
      productId: s.reviews.productId,
      avg: sql<number>`avg(${s.reviews.rating})::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(s.reviews)
    .where(and(inArray(s.reviews.productId, ids), eq(s.reviews.status, "approved")))
    .groupBy(s.reviews.productId);

  const byProduct = new Map(rows.map((r) => [r.productId, r]));

  return products.map((p) => {
    const stat = byProduct.get(p.id);
    const hideSamplePrice = p.isSample && !isSampleDataVisible;
    return {
      id: p.id,
      slug: p.slug,
      type: p.type,
      categorySlug: p.categorySlug,
      title: p.title,
      subtitle: p.subtitle,
      level: p.level,
      priceCents: hideSamplePrice ? 0 : p.priceCents,
      salePriceCents: hideSamplePrice ? null : p.salePriceCents,
      isFree: p.isFree,
      isSample: p.isSample,
      formats: p.formats ?? [],
      cover: p.cover,
      ratingAvg: stat?.avg ?? 0,
      ratingCount: stat?.count ?? 0,
    };
  });
}

export const getFeaturedProducts = cache(
  async (limit = 8): Promise<ProductCardData[]> =>
    withCatalogCache(`featured:${limit}`, async () => {
      await ensureWooCatalogLoaded();
      const db = await getDb();
      const rows = await db
        .select()
        .from(s.products)
        .where(
          and(
            eq(s.products.status, "published"),
            eq(s.products.featured, true),
            sampleVisibilityClause(),
          ),
        )
        .orderBy(
          sql`case when ${s.products.cover} is not null then 0 else 1 end`,
          desc(s.products.popularity),
          desc(s.products.createdAt),
        )
        .limit(limit);
      return attachRatings(rows);
    }),
);

export async function queryProducts(filter: ShopFilter = {}): Promise<{
  items: ProductCardData[];
  total: number;
}> {
  const cacheKey = `queryProducts:${JSON.stringify(filter)}`;
  return withCatalogCache(cacheKey, async () => {
    await ensureWooCatalogLoaded();
    const db = await getDb();
    const conditions = [eq(s.products.status, "published"), sampleVisibilityClause()];

    if (filter.category) {
      conditions.push(eq(s.products.categorySlug, filter.category));
    }
    if (
      filter.format &&
      ["ebook", "course", "tutorial", "service", "bundle"].includes(filter.format)
    ) {
      conditions.push(
        eq(
          s.products.type,
          filter.format as "ebook" | "course" | "tutorial" | "service" | "bundle",
        ),
      );
    }
    if (filter.level && ["beginner", "intermediate", "advanced"].includes(filter.level)) {
      conditions.push(eq(s.products.level, filter.level));
    }
    if (filter.pricing === "free") {
      conditions.push(eq(s.products.isFree, true));
    } else if (filter.pricing === "paid") {
      conditions.push(and(eq(s.products.isFree, false), gte(s.products.priceCents, 1)));
    }
    if (typeof filter.minPrice === "number" && filter.minPrice > 0) {
      conditions.push(gte(s.products.priceCents, filter.minPrice));
    }
    if (typeof filter.maxPrice === "number" && filter.maxPrice > 0) {
      conditions.push(lte(s.products.priceCents, filter.maxPrice));
    }
    if (filter.q && filter.q.trim()) {
      const q = `%${filter.q.trim()}%`;
      conditions.push(
        or(
          ilike(s.products.title, q),
          ilike(s.products.subtitle, q),
          ilike(s.products.description, q),
        ),
      );
    }

    const whereClause = and(...conditions.filter(Boolean));

    const orderBy =
      filter.sort === "newest"
        ? [desc(s.products.createdAt)]
        : filter.sort === "price-asc"
          ? [asc(s.products.priceCents), desc(s.products.popularity)]
          : filter.sort === "price-desc"
            ? [desc(s.products.priceCents), desc(s.products.popularity)]
            : [desc(s.products.popularity), desc(s.products.createdAt)];

    const [[countRow], rows] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(s.products)
        .where(whereClause),
      db
        .select()
        .from(s.products)
        .where(whereClause)
        .orderBy(...orderBy)
        .limit(filter.limit ?? 24)
        .offset(filter.offset ?? 0),
    ]);

    return {
      items: await attachRatings(rows),
      total: countRow?.count ?? 0,
    };
  });
}

export const getProductBySlug = cache(async (slug: string) => {
  const cleanSlug = slug.trim().toLowerCase();
  return withCatalogCache(`productBySlug:${cleanSlug}`, async () => {
    await ensureWooCatalogLoaded();
    const db = await getDb();
    const aliasSlug = WOO_SLUG_ALIASES[cleanSlug];
    const candidateSlugs = aliasSlug ? [cleanSlug, aliasSlug] : [cleanSlug];

    const [product] = await db
      .select()
      .from(s.products)
      .where(and(inArray(s.products.slug, candidateSlugs), eq(s.products.status, "published")));

    if (!product) return null;
    if (product.isSample && product.type === "bundle" && !isSampleDataVisible) return null;

    const [approvedReviews, files, relatedRows, bundleProducts] = await Promise.all([
      db
        .select()
        .from(s.reviews)
        .where(and(eq(s.reviews.productId, product.id), eq(s.reviews.status, "approved")))
        .orderBy(desc(s.reviews.createdAt)),
      db.select().from(s.productFiles).where(eq(s.productFiles.productId, product.id)),
      db
        .select()
        .from(s.products)
        .where(
          and(
            eq(s.products.status, "published"),
            eq(s.products.categorySlug, product.categorySlug),
            sql`${s.products.id} <> ${product.id}`,
            sampleVisibilityClause(),
          ),
        )
        .limit(3),
      product.bundleItems && product.bundleItems.length > 0
        ? db.select().from(s.products).where(inArray(s.products.id, product.bundleItems))
        : Promise.resolve([] as s.Product[]),
    ]);

    const related = await attachRatings(relatedRows);

    return {
      product,
      reviews: approvedReviews,
      files,
      related,
      bundleProducts,
    };
  });
});

export const getCoursesWithCurriculum = cache(async () =>
  withCatalogCache("coursesWithCurriculum", async () => {
    await ensureWooCatalogLoaded();
    const db = await getDb();
    const rows = await db
      .select()
      .from(s.products)
      .where(
        and(
          eq(s.products.status, "published"),
          inArray(s.products.type, ["course", "tutorial"]),
          sampleVisibilityClause(),
        ),
      )
      .orderBy(desc(s.products.popularity));

    const cards = await attachRatings(rows);
    if (cards.length === 0) return [];

    const productIds = cards.map((c) => c.id);
    const courseRows = await db
      .select()
      .from(s.courses)
      .where(inArray(s.courses.productId, productIds));

    const courseByProductId = new Map(courseRows.map((c) => [c.productId, c]));
    const courseIds = courseRows.map((c) => c.id);

    const modRows =
      courseIds.length > 0
        ? await db.select().from(s.modules).where(inArray(s.modules.courseId, courseIds))
        : [];
    const modIds = modRows.map((m) => m.id);

    const lessonRows =
      modIds.length > 0
        ? await db.select().from(s.lessons).where(inArray(s.lessons.moduleId, modIds))
        : [];

    const courseIdByModId = new Map(modRows.map((m) => [m.id, m.courseId]));
    const statsByCourseId = new Map<string, { lessonsCount: number; totalDurationSec: number }>();

    for (const l of lessonRows) {
      const cId = courseIdByModId.get(l.moduleId);
      if (!cId) continue;
      const cur = statsByCourseId.get(cId) ?? { lessonsCount: 0, totalDurationSec: 0 };
      cur.lessonsCount += 1;
      cur.totalDurationSec += l.durationSec ?? 0;
      statsByCourseId.set(cId, cur);
    }

    return cards.map((card) => {
      const course = courseByProductId.get(card.id);
      const stats = course ? statsByCourseId.get(course.id) : undefined;
      return {
        ...card,
        lessonsCount: stats?.lessonsCount ?? 0,
        totalDurationSec: stats?.totalDurationSec ?? 0,
      };
    });
  }),
);

export const getCourseBySlug = cache(async (slug: string) => {
  const cleanSlug = slug.trim().toLowerCase();
  return withCatalogCache(`courseBySlug:${cleanSlug}`, async () => {
    await ensureWooCatalogLoaded();
    const db = await getDb();
    const aliasSlug = WOO_SLUG_ALIASES[cleanSlug];
    const candidateSlugs = aliasSlug ? [cleanSlug, aliasSlug] : [cleanSlug];

    const [product] = await db
      .select()
      .from(s.products)
      .where(and(inArray(s.products.slug, candidateSlugs), eq(s.products.status, "published")));
    if (!product) return null;

    const [course] = await db
      .select()
      .from(s.courses)
      .where(eq(s.courses.productId, product.id));

    const curriculum: {
      id: string;
      title: string;
      position: number;
      lessons: s.Lesson[];
    }[] = [];

    if (course) {
      const mods = await db
        .select()
        .from(s.modules)
        .where(eq(s.modules.courseId, course.id))
        .orderBy(asc(s.modules.position));

      if (mods.length > 0) {
        const modIds = mods.map((m) => m.id);
        const allLessons = await db
          .select()
          .from(s.lessons)
          .where(inArray(s.lessons.moduleId, modIds))
          .orderBy(asc(s.lessons.position));

        const lessonsByModId = new Map<string, s.Lesson[]>();
        for (const l of allLessons) {
          const list = lessonsByModId.get(l.moduleId) ?? [];
          list.push(l);
          lessonsByModId.set(l.moduleId, list);
        }

        for (const m of mods) {
          curriculum.push({
            id: m.id,
            title: m.title,
            position: m.position,
            lessons: lessonsByModId.get(m.id) ?? [],
          });
        }
      }
    }

    return { product, course, curriculum };
  });
});

export async function getArticles(filter?: {
  category?: string;
  level?: "beginner" | "intermediate" | "advanced";
  q?: string;
  limit?: number;
}) {
  const cacheKey = `articles:${JSON.stringify(filter ?? {})}`;
  return withCatalogCache(cacheKey, async () => {
    const db = await getDb();
    const conds = [eq(s.articles.status, "published")];
    if (filter?.category) conds.push(eq(s.articles.categorySlug, filter.category));
    if (filter?.level) conds.push(eq(s.articles.level, filter.level));
    if (filter?.q && filter.q.trim()) {
      const q = `%${filter.q.trim()}%`;
      conds.push(or(ilike(s.articles.title, q), ilike(s.articles.excerpt, q))!);
    }

    return db
      .select()
      .from(s.articles)
      .where(and(...conds))
      .orderBy(desc(s.articles.publishedAt), desc(s.articles.createdAt))
      .limit(filter?.limit ?? 50);
  });
}

export const getArticleBySlug = cache(async (slug: string) =>
  withCatalogCache(`articleBySlug:${slug}`, async () => {
    const db = await getDb();
    const [article] = await db
      .select()
      .from(s.articles)
      .where(and(eq(s.articles.slug, slug), eq(s.articles.status, "published")));
    if (!article) return null;

    const [relatedArticles, relatedProduct] = await Promise.all([
      db
        .select()
        .from(s.articles)
        .where(
          and(
            eq(s.articles.status, "published"),
            sql`${s.articles.id} <> ${article.id}`,
            article.categorySlug ? eq(s.articles.categorySlug, article.categorySlug) : undefined,
          ),
        )
        .limit(3),
      article.relatedProductSlug
        ? db
            .select()
            .from(s.products)
            .where(eq(s.products.slug, article.relatedProductSlug))
            .then(async ([prod]) => {
              if (!prod) return null;
              const [card] = await attachRatings([prod]);
              return card ?? null;
            })
        : Promise.resolve(null),
    ]);

    return { article, relatedArticles, relatedProduct };
  }),
);

export const getApprovedTestimonials = cache(async () =>
  withCatalogCache("approvedTestimonials", async () => {
    const db = await getDb();
    return db
      .select()
      .from(s.testimonials)
      .where(and(eq(s.testimonials.status, "approved"), eq(s.testimonials.consent, true)))
      .orderBy(desc(s.testimonials.createdAt));
  }),
);
