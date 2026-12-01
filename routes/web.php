<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Auth\WebAuthController;
use App\Http\Controllers\StaffDashboardController;
use App\Http\Controllers\StaffTaskController;
use App\Http\Controllers\StaffProductionEntryController;
use App\Http\Controllers\CropHeadDashboardController;
use App\Http\Controllers\CropHeadValidationController;
use App\Http\Controllers\CropHeadTaskManagementController;
use App\Http\Controllers\CropHeadAnalyticsController;
use App\Http\Controllers\CropHeadInventoryMovementController;
use App\Services\ForecastService;
use App\Http\Controllers\AccountSettingsController;
use App\Http\Controllers\BusinessHeadDashboardController;
use App\Http\Controllers\BusinessHeadCropPricingController;
use App\Http\Controllers\BusinessHeadCropMasterController;
use App\Http\Controllers\CropHeadForecastResultController;
use App\Http\Controllers\BusinessHeadHarvestRecordsController;
use App\Http\Controllers\BusinessHeadInventoryController;
use App\Http\Controllers\BusinessHeadReportsController;
use App\Http\Controllers\BusinessHeadForecastController;
use App\Http\Controllers\DirectorDashboardController;
use App\Http\Controllers\DirectorUserManagementController;
use App\Http\Controllers\DirectorAnalyticsController;
use App\Http\Controllers\DirectorForecastResultController;
use App\Http\Controllers\DirectorReportsController;
use App\Http\Controllers\CropHeadReportsController;
use App\Http\Controllers\DirectorProductionMonitoringController;
use App\Http\Controllers\BusinessHeadProductionMonitoringController;
use App\Http\Controllers\StaffSubmissionController;

Route::get('/', function () {
    return redirect('/login');
});

Route::get('/login', function () {
    return Inertia::render('Login', [
        'login_error' => session('login_error'),
    ]);
})->name('login');

Route::post('/login', [WebAuthController::class, 'login']);
Route::get('/logout', [WebAuthController::class, 'logout'])->name('logout');

Route::get('/staff/dashboard', [StaffDashboardController::class, 'index']);
Route::get('/staff/tasks', [StaffTaskController::class, 'index'])->name('staff.tasks');
Route::post('/staff/tasks/{assignment}/start', [StaffTaskController::class, 'start'])->name('staff.tasks.start');
Route::post('/staff/tasks/{assignment}/complete', [StaffTaskController::class, 'complete'])->name('staff.tasks.complete');
Route::get('/staff/production-entries', [StaffProductionEntryController::class, 'index'])->name('staff.production-entries');
Route::post('/staff/production-entries', [StaffProductionEntryController::class, 'store'])->name('staff.production-entries.store');
Route::get('/staff/harvest-records', [StaffProductionEntryController::class, 'harvestRecords'])->name('staff.harvest-records');
Route::get('/staff/mortality-reports', [StaffProductionEntryController::class, 'mortalityReports'])->name('staff.mortality-reports');
Route::get(
    '/staff/submissions',
    [
        StaffSubmissionController::class,
        'index',
    ]
)->name('staff.submissions');


Route::get('/crop-head/dashboard', [CropHeadDashboardController::class, 'index'])
    ->name('crophead.dashboard');
Route::get(
    '/crop-head/staff-accounts',
    [AccountSettingsController::class, 'staffManagement']
)->name('crophead.staff-accounts');
Route::get('/crop-head/validation', [CropHeadValidationController::class, 'index'])
    ->name('crophead.validation');
Route::post('/crop-head/validation/{entry}/validate', [CropHeadValidationController::class, 'validateEntry'])
    ->name('crophead.validation.validate');
Route::post('/crop-head/validation/{entry}/reject', [CropHeadValidationController::class, 'rejectEntry'])
    ->name('crophead.validation.reject');
Route::get(
    '/crop-head/task-management',
    [CropHeadTaskManagementController::class, 'index']
);
Route::post(
    '/crop-head/task-management/create',
    [CropHeadTaskManagementController::class, 'store']
);
Route::patch(
    '/crop-head/task-management/{task}',
    [CropHeadTaskManagementController::class, 'update']
)->name('crophead.task-management.update');

Route::delete(
    '/crop-head/task-management/{task}',
    [CropHeadTaskManagementController::class, 'destroy']
)->name('crophead.task-management.destroy');
Route::post(
    '/crop-head/task-management/{task}/cancel',
    [CropHeadTaskManagementController::class, 'cancel']
);
Route::get('/crop-head/descriptive-analytics', [CropHeadAnalyticsController::class, 'index'])
    ->name('crophead.analytics');
Route::get(
    '/crop-head/reports',
    [CropHeadReportsController::class, 'index']
)->name('crophead.reports');
Route::get(
    '/crop-head/inventory-movement',
    [CropHeadInventoryMovementController::class, 'index']
)->name('crophead.inventory-movement');

Route::post(
    '/crop-head/inventory-movement',
    [CropHeadInventoryMovementController::class, 'store']
)->name('crophead.inventory-movement.store');
Route::get('/test-generate-forecast', function (ForecastService $forecastService) {
    $forecastService->generateSmaForecasts();

    return 'Forecast generated successfully.';
});
Route::get('/crop-head/forecast-results', [CropHeadForecastResultController::class, 'index'])
    ->name('crop-head.forecast-results');
    

Route::middleware(['auth'])->group(function () {

    Route::get(
        '/business-head/dashboard',
        [BusinessHeadDashboardController::class, 'index']
    )->name('business-head.dashboard');

    /*
    |--------------------------------------------------------------------------
    | Business Office Head — Crop Master List
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/business-head/crop-master',
        [BusinessHeadCropMasterController::class, 'index']
    )->name('business-head.crop-master');

    Route::patch(
        '/business-head/crop-master/{crop}',
        [BusinessHeadCropMasterController::class, 'update']
    )->name('business-head.crop-master.update');
    
    /*
    |--------------------------------------------------------------------------
    | 3.1 Crop Pricing CRUD
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/business-head/crop-pricing',
        [
            BusinessHeadCropPricingController::class,
            'index',
        ]
    )->name('business-head.crop-pricing');


    Route::post(
        '/business-head/crop-pricing',
        [
            BusinessHeadCropPricingController::class,
            'store',
        ]
    )->name('business-head.crop-pricing.store');

    Route::post(
    '/business-head/crop-pricing/new-crop',
    [
        BusinessHeadCropPricingController::class,
        'storeNewCrop',
    ]
)->name('business-head.crop-pricing.new-crop');


    Route::patch(
        '/business-head/crop-pricing/{cropPricing}',
        [
            BusinessHeadCropPricingController::class,
            'update',
        ]
    )->name('business-head.crop-pricing.update');


    Route::delete(
        '/business-head/crop-pricing/{cropPricing}',
        [
            BusinessHeadCropPricingController::class,
            'destroy',
        ]
    )->name('business-head.crop-pricing.destroy');


    /*
    |--------------------------------------------------------------------------
    | 3.2 Production Monitoring
    |--------------------------------------------------------------------------
    |
    | This will become the consolidated page containing:
    | - Harvest Records
    | - Inventory Records
    | - Crop Pricing Records
    |
    | We will add the new controller/page after 3.1 is finalized.
    |--------------------------------------------------------------------------
    */


    /*
    |--------------------------------------------------------------------------
    | Existing Harvest / Inventory Routes
    |--------------------------------------------------------------------------
    |
    | Keep temporarily so existing pages/functions do not break.
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/business-head/harvest-records',
        [
            BusinessHeadHarvestRecordsController::class,
            'index',
        ]
    )->name('business-head.harvest-records');


    Route::get(
        '/business-head/inventory',
        [
            BusinessHeadInventoryController::class,
            'index',
        ]
    )->name('business-head.inventory');


    /*
    |--------------------------------------------------------------------------
    | 3.3 Reports
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/business-head/reports',
        [
            BusinessHeadReportsController::class,
            'index',
        ]
    )->name('business-head.reports');


    /*
    |--------------------------------------------------------------------------
    | Old BOH Forecast Route
    |--------------------------------------------------------------------------
    |
    | Keep temporarily for safety, but remove Forecast Results from the BOH menu.
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/business-head/forecast-results',
        [
            BusinessHeadForecastController::class,
            'index',
        ]
    )->name('business-head.forecast-results');

});
Route::get(
    '/business-head/production-monitoring',
    [
        BusinessHeadProductionMonitoringController::class,
        'index',
    ]
)->name('business-head.production-monitoring');


Route::get(
    '/director/dashboard',
    [DirectorDashboardController::class, 'index']
)->name('director.dashboard');
Route::get(
    '/director/users',
    [DirectorUserManagementController::class, 'index']
)->name('director.users');

Route::post(
    '/director/users',
    [DirectorUserManagementController::class, 'store']
)->name('director.users.store');

Route::patch(
    '/director/users/{user}',
    [DirectorUserManagementController::class, 'update']
)->name('director.users.update');

Route::patch(
    '/director/users/{user}/toggle-status',
    [
        DirectorUserManagementController::class,
        'toggleStatus',
    ]
)->name('director.users.toggle-status');
Route::get(
    '/director/production-monitoring',
    [DirectorProductionMonitoringController::class, 'index']
)->name('director.production-monitoring');
Route::get(
    '/director/analytics',
    [DirectorAnalyticsController::class, 'index']
)->name('director.analytics');
Route::get(
    '/director/forecast-results',
    [DirectorForecastResultController::class, 'index']
)->name('director.forecast-results');
Route::get(
    '/director/reports',
    [DirectorReportsController::class, 'index']
)->name('director.reports');





Route::middleware('auth')->group(function () {
    Route::get('/account/settings', [AccountSettingsController::class, 'edit'])
        ->name('account.settings');

    Route::patch('/account/settings/email', [AccountSettingsController::class, 'updateEmail'])
        ->name('account.settings.email');

    Route::patch('/account/settings/password', [AccountSettingsController::class, 'updatePassword'])
        ->name('account.settings.password');
});

Route::post(
    '/account/settings/staff',
    [AccountSettingsController::class, 'storeStaff']
)->name('account.settings.staff.store');

Route::patch(
    '/account/settings/staff/{staff}',
    [AccountSettingsController::class, 'updateStaff']
)->name('account.settings.staff.update');

Route::patch(
    '/account/settings/staff/{staff}/password',
    [AccountSettingsController::class, 'resetStaffPassword']
)->name('account.settings.staff.password');

Route::patch(
    '/account/settings/staff/{staff}/status',
    [AccountSettingsController::class, 'toggleStaffStatus']
)->name('account.settings.staff.status');