<?php

use App\Models\ContactMessage;
use App\Models\Subscriber;
use Inertia\Testing\AssertableInertia as Assert;

/*
| Contact form → messages inbox, newsletter → subscribers, activity log.
*/

test('the contact page renders in both languages', function () {
    $this->get('/ar/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('public/contact')->has('seo'));

    $this->get('/fr/contact')->assertOk();
});

test('a visitor can send a message that lands in the admin inbox', function () {
    $this->from('/ar/contact')
        ->post('/ar/contact', [
            'name' => 'محمد',
            'email' => 'visitor@example.org',
            'phone' => '+212 600 00 00 00',
            'subject' => 'طلب معلومات',
            'message' => 'أود الاستفسار عن طريقة الانخراط في النقابة.',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/ar/contact')
        ->assertSessionHas('success');

    $message = ContactMessage::sole();
    expect($message->locale)->toBe('ar')->and($message->read_at)->toBeNull();

    $this->actingAs(superAdmin())
        ->get('/admin/messages')
        ->assertInertia(fn (Assert $page) => $page
            ->where('unreadCount', 1)
            ->where('messages.data.0.subject', 'طلب معلومات'));

    $this->get("/admin/messages/{$message->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/messages/show')
            ->where('message.email', 'visitor@example.org'));

    expect($message->fresh()->read_at)->not->toBeNull();
});

test('the contact form is validated', function () {
    $this->post('/ar/contact', ['email' => 'not-an-email', 'message' => 'short'])
        ->assertSessionHasErrors(['name', 'email', 'subject', 'message']);

    expect(ContactMessage::count())->toBe(0);
});

test('bots filling the honeypot are silently ignored', function () {
    $this->post('/ar/contact', [
        'name' => 'Bot',
        'email' => 'bot@example.org',
        'subject' => 'Buy now',
        'message' => 'Spam spam spam spam.',
        'website' => 'https://spam.example',
    ])->assertSessionHas('success');

    expect(ContactMessage::count())->toBe(0);
});

test('super admin can delete a message', function () {
    $message = ContactMessage::factory()->create();

    $this->actingAs(superAdmin())
        ->delete("/admin/messages/{$message->id}")
        ->assertRedirect('/admin/messages');

    expect(ContactMessage::count())->toBe(0);
});

test('a visitor can subscribe to the newsletter once', function () {
    $this->post('/fr/newsletter', ['email' => 'Reader@Example.org'])
        ->assertSessionHasNoErrors()
        ->assertSessionHas('newsletter');

    $this->post('/fr/newsletter', ['email' => 'reader@example.org'])
        ->assertSessionHas('newsletter');

    expect(Subscriber::sole())
        ->email->toBe('reader@example.org')
        ->locale->toBe('fr')
        ->confirmed_at->toBeNull();
});

test('newsletter errors use their own error bag', function () {
    $this->withHeader('X-Inertia-Error-Bag', 'newsletter')
        ->from('/ar/contact')
        ->post('/ar/newsletter', ['email' => 'nope'])
        ->assertSessionHasErrors('email');

    // The page rendered after the redirect exposes them under errors.newsletter,
    // so the contact form on the same page does not show them.
    $this->withHeader('X-Inertia-Error-Bag', 'newsletter')
        ->get('/ar/contact')
        ->assertInertia(fn (Assert $page) => $page
            ->has('errors.newsletter.email')
            ->missing('errors.email'));
});

test('super admin can list, export and delete subscribers', function () {
    Subscriber::factory()->create(['email' => 'one@example.org']);
    $two = Subscriber::factory()->create(['email' => 'two@example.org']);
    $admin = superAdmin();

    $this->actingAs($admin)
        ->get('/admin/subscribers?search=one')
        ->assertInertia(fn (Assert $page) => $page
            ->has('subscribers.data', 1)
            ->where('subscribers.data.0.email', 'one@example.org'));

    $csv = $this->get('/admin/subscribers/export')->assertOk()->streamedContent();
    expect($csv)->toContain('one@example.org')->toContain('two@example.org');

    $this->delete("/admin/subscribers/{$two->id}")->assertRedirect();
    expect(Subscriber::count())->toBe(1);
});

test('the activity log lists recorded operations', function () {
    $admin = superAdmin();
    $editor = publicationAdmin();

    $this->actingAs($admin)->put("/admin/users/{$editor->id}", [
        'name' => 'Nom modifié',
        'email' => $editor->email,
        'role' => 'publication_admin',
        'is_active' => true,
        'locale' => 'ar',
    ]);

    $this->get('/admin/activity-log?log=users')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/activity-log/index')
            ->where('filters.log', 'users')
            ->where('activities.data.0.event', 'updated')
            ->where('activities.data.0.causer', $admin->name));
});
