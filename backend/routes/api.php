<?php

use App\Http\Controllers\AmenityController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\GalleryController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OTPController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\StripeWebhookController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;



Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/@{user:username}', [ProfileController::class, 'show']);

Route::get('/rooms', [RoomController::class, 'index']);
Route::get('/rooms/{room:slug}', [RoomController::class, 'show']);

Route::get('/amenities', [AmenityController::class, 'index']);
Route::get('/amenities/{amenity}', [AmenityController::class, 'show']);

Route::get('/{room:slug}/reviews', [ReviewController::class, 'roomReviews']);
Route::get('/@{user:username}/reviews', [ReviewController::class, 'userReviews']);

Route::get('/blogs/published', [BlogController::class, 'publishedBlogs']);
Route::get('/blogs/{blog}', [BlogController::class, 'show']);
Route::get('/@{user:username}/blogs', [BlogController::class, 'userBlogs']);

Route::get('/comments/{blog:slug}', [CommentController::class, 'index']);

Route::get('/staff', [StaffController::class, 'index']);
Route::get('/staff/@{user:username}', [StaffController::class, 'show']);

Route::post('/otp/sendReset', [OTPController::class, 'sendReset']);
Route::post('/otp/resetPassword', [OTPController::class, 'resetPassword']);

Route::get('/galleries', [GalleryController::class, 'galleries']);
Route::get('/gallery/{gallery}', [GalleryController::class, 'index']);
Route::get('/gallery/image/{gallery}', [GalleryController::class, 'show']);

Route::post('/stripe/webhook', [StripeWebhookController::class, 'handleWebhook']);

Route::get('/search', [RoomController::class, 'search']);

Route::group(['middleware' => ['auth:sanctum']], function () {
  Route::get('/user', function (Request $request) {
    return $request->user();
  });

  Route::get('/logout', [AuthController::class, 'logout']);

  Route::patch('/@{user:username}', [ProfileController::class, 'update']);
  Route::delete('/@{user:username}', [ProfileController::class, 'destroy']);


  Route::get('/bookings', [BookingController::class, 'index']);
  Route::get('/bookings/{booking}', [BookingController::class, 'show']);
  Route::get('/bookings/room/{room:slug}', [BookingController::class, 'bookedDates']);
  Route::post('/bookings', [BookingController::class, 'store']);
  Route::patch('/bookings/{booking}', [BookingController::class, 'update']);
  Route::delete('/bookings/{booking}', [BookingController::class, 'destroy']);

  Route::get('/payments/{payment}', [PaymentController::class, 'show']);
  Route::post('/payments/{booking}', [PaymentController::class, 'store']);
  Route::patch('/payments/{payment}', [PaymentController::class, 'update']);
  Route::delete('/payments/{payment}', [PaymentController::class, 'destroy']);

  Route::post('/{room:slug}/reviews', [ReviewController::class, 'store']);
  Route::get('/reviews/{review}', [ReviewController::class, 'show']);
  Route::patch('/reviews/{review}', [ReviewController::class, 'update']);
  Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);

  Route::post('/comments/{blog:slug}', [CommentController::class, 'store']);
  Route::patch('/comments/{comment}', [CommentController::class, 'update']);
  Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

  Route::get('/notifications', [NotificationController::class, 'index']);
  Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);

  Route::post('/otp/send', [OTPController::class, 'send']);
  Route::post('/otp/verify', [OTPController::class, 'verify']);
});

Route::middleware(['auth:sanctum', 'admin'])->group(function () {
  Route::post('/rooms', [RoomController::class, 'store']);
  Route::patch('/rooms/{room:slug}', [RoomController::class, 'update']);
  Route::delete('/rooms/{room:slug}', [RoomController::class, 'destroy']);
  Route::get('/payments', [PaymentController::class, 'index']);

  Route::post('/amenities', [AmenityController::class, 'store']);
  Route::patch('/amenities/{amenity}', [AmenityController::class, 'update']);
  Route::delete('/amenities/{amenity}', [AmenityController::class, 'destroy']);

  Route::get('/blogs', [BlogController::class, 'index']);
  Route::post('/blogs', [BlogController::class, 'store']);
  Route::patch('/blogs/{blog}', [BlogController::class, 'update']);
  Route::delete('/blogs/{blog}', [BlogController::class, 'destroy']);

  Route::post('/staffs', [StaffController::class, 'store']);
  Route::patch('/staffs/@{user:username}', [StaffController::class, 'update']);
  Route::delete('/staffs/@{user:username}', [StaffController::class, 'destroy']);

  Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

  Route::get('/gallery/user/{user}', [GalleryController::class, 'user_images']);
  Route::post('/gallery', [GalleryController::class, 'store']);
  Route::patch('/gallery/image/{image}', [GalleryController::class, 'update']);
  Route::delete('/gallery/image/{image}', [GalleryController::class, 'destroy']);
});
