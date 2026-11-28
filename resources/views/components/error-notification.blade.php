<div
    class="error-notification hide"
    id="errorNotification"
    data-auto-show="{{ session('error') ? 'true' : 'false' }}"
>
    <img src="{{ asset('images/icons/error.svg') }}" alt="">
    <div class="error-text">
        <span>Error</span>
        <p id="errorNotificationText">{{ session('error') }}</p>
    </div>
    <button type="button" class="close-error-notification" id="closeErrorNotification">
        <img src="{{ asset('images/icons/close.svg') }}" alt="">
    </button>
    <div class="error-notification-progress" id="errorNotificationProgress"></div>
</div>