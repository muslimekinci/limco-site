export const LARAVEL_MIGRATION_BLUEPRINT = `<?php
// database/migrations/2026_01_01_000001_create_limco_cms_tables.php
use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('hero_slides', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('sort_order')->default(1);
            $table->string('kicker', 160);
            $table->string('title', 200);
            $table->text('subtitle');
            $table->string('cta_label', 80);
            $table->string('cta_target', 40)->default('contact');
            $table->string('image_url');
            $table->string('image_alt', 200);
            $table->string('standard_ref', 120)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('number', 10);
            $table->string('title', 160);
            $table->string('standard', 160);
            $table->text('short_description');
            $table->longText('full_description');
            $table->text('aeo_direct_answer');
            $table->json('deliverables');
            $table->json('sectors');
            $table->string('seo_title', 70);
            $table->string('seo_description', 170);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title', 200);
            $table->string('category', 80);
            $table->text('excerpt');
            $table->text('aeo_summary');
            $table->longText('content_json');
            $table->string('author', 120);
            $table->string('author_role', 120);
            $table->date('published_at');
            $table->unsignedSmallInteger('read_time_minutes')->default(5);
            $table->string('image_url');
            $table->string('image_alt', 200);
            $table->boolean('is_featured')->default(false);
            $table->enum('status', ['published', 'draft'])->default('published');
            $table->string('seo_title', 70);
            $table->string('seo_description', 170);
            $table->json('geo_keywords')->nullable();
            $table->json('faqs')->nullable();
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('category', 80);
            $table->string('question', 240);
            $table->text('answer');
            $table->unsignedInteger('sort_order')->default(1);
            $table->timestamps();
        });

        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('full_name', 120);
            $table->string('company', 160);
            $table->string('email', 160);
            $table->string('phone', 40);
            $table->string('service_interest', 120);
            $table->string('source', 60);
            $table->text('message');
            $table->text('metrics_summary')->nullable();
            $table->enum('status', ['Yeni', 'İncelendi', 'Teklif Verildi'])->default('Yeni');
            $table->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->longText('value')->nullable();
            $table->timestamps();
        });
    }
};`;

export const LARAVEL_ROUTES_BLUEPRINT = `<?php
// routes/web.php — LIMCO Kurumsal Site & Yönetim Paneli Rotaları
use App\\Http\\Controllers\\Front\\HomeController;
use App\\Http\\Controllers\\Front\\ServiceController;
use App\\Http\\Controllers\\Front\\BlogController;
use App\\Http\\Controllers\\Front\\LeadController;
use App\\Http\\Controllers\\Admin\\DashboardController;
use App\\Http\\Controllers\\Admin\\SlideAdminController;
use App\\Http\\Controllers\\Admin\\PostAdminController;
use App\\Http\\Controllers\\Admin\\ServiceAdminController;
use App\\Http\\Controllers\\Admin\\FaqAdminController;
use App\\Http\\Controllers\\Admin\\LeadAdminController;
use App\\Http\\Controllers\\Admin\\SeoSettingController;

// Public SEO / GEO / AEO Rotaları
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/hizmetler/{service:slug}', [ServiceController::class, 'show'])->name('services.show');
Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{post:slug}', [BlogController::class, 'show'])->name('blog.show');
Route::post('/talep-gonder', [LeadController::class, 'store'])->name('leads.store');
Route::get('/sitemap.xml', [HomeController::class, 'sitemap'])->name('sitemap');

// Admin CMS Paneli (Laravel Breeze / Sanctum korumalı)
Route::prefix('yonetim')->middleware(['auth', 'verified'])->name('admin.')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    Route::resource('sliders', SlideAdminController::class);
    Route::resource('posts', PostAdminController::class);
    Route::resource('services', ServiceAdminController::class)->only(['index', 'edit', 'update']);
    Route::resource('faqs', FaqAdminController::class);
    Route::resource('leads', LeadAdminController::class)->only(['index', 'update', 'destroy']);
    Route::get('seo-ayarlari', [SeoSettingController::class, 'edit'])->name('seo.edit');
    Route::put('seo-ayarlari', [SeoSettingController::class, 'update'])->name('seo.update');
});`;
