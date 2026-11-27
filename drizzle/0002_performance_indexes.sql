CREATE INDEX IF NOT EXISTS "products_featured_popularity_idx" ON "products" USING btree ("featured","popularity");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "product_files_product_idx" ON "product_files" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "order_items_order_idx" ON "order_items" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "modules_course_idx" ON "modules" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "lessons_module_idx" ON "lessons" USING btree ("module_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "reviews_product_status_idx" ON "reviews" USING btree ("product_id","status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "articles_status_category_idx" ON "articles" USING btree ("status","category_slug");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "testimonials_status_consent_idx" ON "testimonials" USING btree ("status","consent");
