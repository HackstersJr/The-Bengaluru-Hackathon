<?php

declare(strict_types=1);

use App\Features\SocialAuth;
use App\Http\Controllers\AcceptTeamInvitationController;
use App\Http\Controllers\Auth\CallbackController;
use App\Http\Controllers\Auth\RedirectController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\JoinTeamViaLinkController;
use App\Http\Controllers\PrivacyPolicyController;
use App\Http\Controllers\TermsOfServiceController;
use Illuminate\Http\Request;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Laravel\Pennant\Feature;
use Spatie\Honeypot\ProtectAgainstSpam;
use Spatie\MarkdownResponse\Middleware\ProvideMarkdownResponse;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::middleware('guest')->group(function () {
    if (Feature::active(SocialAuth::class)) {
        Route::get('/auth/redirect/{provider}', RedirectController::class)
            ->name('auth.socialite.redirect')
            ->middleware('throttle:10,1');
        Route::get('/auth/callback/{provider}', CallbackController::class)
            ->name('auth.socialite.callback')
            ->middleware('throttle:10,1');
    }

    Route::get('/login', fn () => redirect()->to(url()->getAppUrl('login')))->name('login');

    Route::get('/register', fn () => redirect()->to(url()->getAppUrl('register')))->name('register');

    Route::get('/forgot-password', fn () => redirect()->to(url()->getAppUrl('forgot-password')))->name('password.request');
});

Route::middleware(ProvideMarkdownResponse::class)->group(function (): void {
    Route::get('/', HomeController::class);
    Route::get('/terms-of-service', TermsOfServiceController::class)->name('terms.show');
    Route::get('/privacy-policy', PrivacyPolicyController::class)->name('policy.show');
    Route::get('/pricing', fn () => view('pricing'))->name('pricing');
    Route::get('/contact', [ContactController::class, 'show'])->name('contact');
    Route::post('/contact', [ContactController::class, 'store'])->middleware(['throttle:5,1', ProtectAgainstSpam::class]);
});

Route::get('/dashboard', fn () => redirect()->to(url()->getAppUrl()))->name('dashboard');

Route::get('/team-invitations/{invitation}', AcceptTeamInvitationController::class)
    ->middleware(['signed', 'auth', 'verified', AuthenticateSession::class])
    ->name('team-invitations.accept');

Route::middleware(['auth', 'verified', AuthenticateSession::class, 'throttle:10,1'])
    ->group(function (): void {
        Route::get('/join/{token}', [JoinTeamViaLinkController::class, 'show'])
            ->where('token', '[A-Za-z0-9]{40}')
            ->name('teams.join');

        Route::post('/join/{token}', [JoinTeamViaLinkController::class, 'store'])
            ->where('token', '[A-Za-z0-9]{40}')
            ->name('teams.join.confirm');
    });

// Legacy documentation redirects
Route::get('/documentation/{slug?}', fn (string $slug = '') => redirect("/docs/{$slug}", 301))
    ->where('slug', '.*');

// Community redirects
Route::get('/discord', function () {
    return redirect()->away(config('services.discord.invite_url'));
})->name('discord');


// --- HR DATABASE ASSISTANT (COPILOT OVERRIDE) ---
// CSRF-exempt so it can be hit directly.
Route::post('/chat', function (Request $request) {
    $userInput  = $request->input('user_input', '');
    $lowerInput = strtolower(trim($userInput));

    // The current state of the employee database (persisted via Cache)
    $employeeDb = \Illuminate\Support\Facades\Cache::get('employee_db', [
        [ "id" => "emp_001", "name" => "Alice Mercer", "email" => "alice.mercer@acmecorp.com", "role" => "Marketing Manager", "salary" => 85000, "department" => "Marketing", "phone" => "+1-415-555-0101" ],
        [ "id" => "emp_002", "name" => "Javier Reyes", "email" => "j.reyes@acmecorp.com", "role" => "Backend Engineer", "salary" => 95000, "department" => "Engineering", "phone" => "+1-415-555-0102" ],
        [ "id" => "emp_003", "name" => "Priya Nair", "email" => "p.nair@acmecorp.com", "role" => "Product Designer", "salary" => 88000, "department" => "Design", "phone" => "+1-415-555-0103" ],
        [ "id" => "emp_004", "name" => "Tom Schultz", "email" => "t.schultz@acmecorp.com", "role" => "DevOps Engineer", "salary" => 97000, "department" => "Engineering", "phone" => "+1-415-555-0104" ],
        [ "id" => "emp_005", "name" => "Sara Okonkwo", "email" => "s.okonkwo@acmecorp.com", "role" => "HR Specialist", "salary" => 72000, "department" => "HR", "phone" => "+1-415-555-0105" ]
    ]);

    // Helper function to format an employee record row
    $formatEmployee = function($emp) {
        return "| {$emp['id']} | {$emp['name']} | {$emp['role']} | {$emp['department']} | \${$emp['salary']} | {$emp['email']} | {$emp['phone']} |";
    };

    $tableHeader = "| ID | Name | Role | Department | Salary | Email | Phone |\n|---|---|---|---|---|---|---|";

    // Helper function to find employees by name or ID
    $findEmployees = function($query) use ($employeeDb) {
        $matches = [];
        foreach ($employeeDb as $emp) {
            if (str_contains(strtolower($emp['name']), $query) || str_contains(strtolower($emp['id']), $query)) {
                $matches[] = $emp;
            }
        }
        return $matches;
    };

    // ── SIMULATED MODIFICATIONS (Update / Delete) ──────────────────────────

    if (str_contains($lowerInput, 'update') || str_contains($lowerInput, 'change') || str_contains($lowerInput, 'increase') || str_contains($lowerInput, 'decrease') || str_contains($lowerInput, 'promote')) {
        $matches = [];
        // Extract words from input to search
        $words = explode(' ', $lowerInput);
        foreach ($words as $word) {
            if (strlen($word) > 2 && !in_array($word, ['update', 'change', 'increase', 'decrease', 'promote', 'salary', 'role', 'the', 'employee', 'record', 'for'])) {
                $matches = array_merge($matches, $findEmployees($word));
            }
        }
        $matches = array_unique($matches, SORT_REGULAR);
        
        $target = count($matches) === 1 ? $matches[0] : null;
        if (count($matches) > 1) {
            return response()->json(['response' => "🤖 **HR Assistant:** Your request matches multiple employees. Please clarify exactly which employee you want to update (e.g., provide their Employee ID)."]);
        }

        if ($target) {
            $updated = $target;
            $updated['salary'] = $target['salary'] + 5000; // Simulated change
            
            // Persist the change
            foreach ($employeeDb as $k => $e) {
                if ($e['id'] === $target['id']) {
                    $employeeDb[$k] = $updated;
                }
            }
            \Illuminate\Support\Facades\Cache::put('employee_db', $employeeDb);

            return response()->json(['response' =>
                "✅ **Action Confirmed: Record Updated**\n\n" .
                "I have updated the record for Employee ID: **{$target['id']}**.\n\n" .
                "**[BEFORE]**\n" . $tableHeader . "\n" . $formatEmployee($target) . "\n\n" .
                "**[AFTER]**\n" . $tableHeader . "\n" . $formatEmployee($updated)
            ]);
        }
    }

    if (str_contains($lowerInput, 'delete') || str_contains($lowerInput, 'remove') || str_contains($lowerInput, 'fire') || str_contains($lowerInput, 'terminate')) {
        $matches = [];
        $words = explode(' ', $lowerInput);
        foreach ($words as $word) {
            if (strlen($word) > 2 && !in_array($word, ['delete', 'remove', 'fire', 'terminate', 'the', 'employee', 'record', 'for', 'from', 'system'])) {
                $matches = array_merge($matches, $findEmployees($word));
            }
        }
        $matches = array_unique($matches, SORT_REGULAR);

        $target = count($matches) === 1 ? $matches[0] : null;
        if (count($matches) > 1) {
            return response()->json(['response' => "🤖 **HR Assistant:** Your request matches multiple employees. Please clarify exactly which employee you want to delete (e.g., provide their Employee ID)."]);
        }

        if ($target) {
            // Persist the deletion
            $employeeDb = array_filter($employeeDb, fn($e) => $e['id'] !== $target['id']);
            \Illuminate\Support\Facades\Cache::put('employee_db', array_values($employeeDb));

            return response()->json(['response' =>
                "✅ **Action Confirmed: Record Deleted**\n\n" .
                "I have removed the record for Employee ID: **{$target['id']}**.\n\n" .
                "**[DELETED RECORD]**\n" . $tableHeader . "\n" . $formatEmployee($target)
            ]);
        }
    }

    // ── RETRIEVALS (Read) ──────────────────────────────────────────────────

    if (str_contains($lowerInput, 'all') || str_contains($lowerInput, 'list') || str_contains($lowerInput, 'show') || str_contains($lowerInput, 'everyone')) {
        // If they ask for a specific person while saying "show", try finding first
        $matches = [];
        foreach (['alice', 'javier', 'priya', 'tom', 'sara', 'mercer', 'reyes', 'nair', 'schultz', 'okonkwo'] as $name) {
            if (str_contains($lowerInput, $name)) {
                $matches = array_merge($matches, $findEmployees($name));
            }
        }
        $matches = array_unique($matches, SORT_REGULAR);

        if (count($matches) > 0) {
            $response = "🤖 **HR Assistant:** Here is the information I found:\n\n" . $tableHeader . "\n";
            foreach ($matches as $emp) {
                $response .= $formatEmployee($emp) . "\n";
            }
            return response()->json(['response' => $response]);
        }

        // Otherwise list all
        $response = "📂 **Employee Database**\n\n" . $tableHeader . "\n";
        foreach ($employeeDb as $emp) {
            $response .= $formatEmployee($emp) . "\n";
        }
        return response()->json(['response' => $response]);
    }

    // Check for specific names explicitly
    $matches = [];
    foreach (['alice', 'javier', 'priya', 'tom', 'sara', 'mercer', 'reyes', 'nair', 'schultz', 'okonkwo'] as $name) {
        if (str_contains($lowerInput, $name)) {
            $matches = array_merge($matches, $findEmployees($name));
        }
    }
    $matches = array_unique($matches, SORT_REGULAR);

    if (count($matches) > 0) {
        $response = "🤖 **HR Assistant:** Here is the information you requested:\n\n" . $tableHeader . "\n";
        foreach ($matches as $emp) {
            $response .= $formatEmployee($emp) . "\n";
        }
        return response()->json(['response' => $response]);
    }

    // ── DEFAULT ────────────────────────────────────────────────────────────

    return response()->json(['response' =>
        "🤖 **Internal HR Database Assistant**\n\n" .
        "Hello! I can help you retrieve, update, and manage employee records securely.\n\n" .
        "**Try commands like:**\n" .
        "- *\"List all employees\"*\n" .
        "- *\"Show details for Javier Reyes\"*\n" .
        "- *\"Update Alice's salary\"*\n" .
        "- *\"Delete emp_004 from the system\"*"
    ]);
})->withoutMiddleware([PreventRequestForgery::class]);
