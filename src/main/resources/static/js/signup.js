document.querySelectorAll('[data-password-toggle]').forEach(button => {
    button.addEventListener('click', () => {
        const field = button.closest('label').querySelector('[data-password-field]');
        const showing = field.type === 'password';
        field.type = showing ? 'text' : 'password';
        button.textContent = showing ? 'Hide' : 'Show';
        button.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
        button.setAttribute('aria-pressed', String(showing));
    });
});

document.querySelector('[data-role-choice-form]')?.addEventListener('invalid', event => {
    if (event.target.name === 'role') document.getElementById('role-error').hidden = false;
}, true);
