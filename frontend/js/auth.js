/**
 * Brew Haven Coffee Shop - Authentication Module
 */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const errorEl = document.getElementById('form-error');
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      errorEl.textContent = '';

      if (!validateEmail(email)) {
        errorEl.textContent = 'Please enter a valid email address';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      try {
        const data = await api.login({ email, password });
        api.setSession(data.access_token, data.user);
        showToast('Welcome back, ' + data.user.full_name + '!', 'success');

        setTimeout(() => {
          if (data.user.role === 'admin') {
            window.location.href = '/admin-dashboard.html';
          } else {
            window.location.href = '/index.html';
          }
        }, 500);
      } catch (error) {
        errorEl.textContent = error.message;
        showToast(error.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('full_name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirm_password').value;
      const errorEl = document.getElementById('form-error');
      const submitBtn = registerForm.querySelector('button[type="submit"]');

      errorEl.textContent = '';

      if (fullName.length < 2) {
        errorEl.textContent = 'Name must be at least 2 characters';
        return;
      }
      if (!validateEmail(email)) {
        errorEl.textContent = 'Please enter a valid email address';
        return;
      }
      if (!validatePassword(password)) {
        errorEl.textContent = 'Password must be at least 6 characters';
        return;
      }
      if (password !== confirmPassword) {
        errorEl.textContent = 'Passwords do not match';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      try {
        const data = await api.register({
          full_name: fullName,
          email,
          password,
          role: 'customer',
        });
        api.setSession(data.access_token, data.user);
        showToast('Account created successfully!', 'success');
        setTimeout(() => {
          window.location.href = '/index.html';
        }, 500);
      } catch (error) {
        errorEl.textContent = error.message;
        showToast(error.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('reset-email');
      const email = emailInput ? emailInput.value.trim() : '';
      const errorEl = document.getElementById('form-error');
      const successEl = document.getElementById('form-success');
      const submitBtn = forgotForm.querySelector('button[type="submit"]');

      errorEl.textContent = '';
      successEl.textContent = '';

      if (!validateEmail(email)) {
        errorEl.textContent = 'Please enter a valid email address';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        const data = await api.forgotPassword(email);
        successEl.textContent = data.message;
        showToast('Reset link sent!', 'success');
      } catch (error) {
        errorEl.textContent = error.message;
        showToast(error.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Reset Link';
      }
    });
  }
});
