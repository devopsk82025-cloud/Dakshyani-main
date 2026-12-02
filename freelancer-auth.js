(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const cfg = window.DEEKSHA_SUPABASE || {};

  const client = window.supabase?.createClient(
    cfg.url,
    cfg.anonKey
  );

  const forms = [
    'loginForm',
    'resetForm',
    'newPasswordForm'
  ];

  let mode = 'login';

  function message(text, type = 'info') {
    const el = $('message');
    el.textContent = text;
    el.className = `message ${type}`;
  }

  function show(formId) {
    forms.forEach(id => {
      $(id).classList.toggle('hidden', id !== formId);
    });
  }

  function setMode(next) {
    mode = next;
    show('loginForm');

    $('authTabs').classList.remove('hidden');

    $('authTabs')
      .querySelectorAll('button')
      .forEach(button => {
        button.classList.toggle(
          'active',
          button.dataset.mode === next
        );
      });

    const registering = next === 'register';

    $('authHeading').textContent = registering
      ? 'Create your freelancer account'
      : 'Welcome back';

    $('authIntro').textContent = registering
      ? 'Register to access your Deeksha Freelancer workspace.'
      : 'Sign in to view your assigned clients, projects, sprint tasks and profile.';

    $('fullNameWrap').classList.toggle('hidden', !registering);
    $('confirmWrap').classList.toggle('hidden', !registering);
    $('forgotButton').classList.toggle('hidden', registering);

    $('submitButton').textContent = registering
      ? 'Create account'
      : 'Log in securely';

    message('');
  }

  async function checkFreelancer(user) {
    const { data: profile, error } = await client
      .from('profiles')
      .select('id,full_name,email,role,account_status')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;

    if (!profile) {
      await client.auth.signOut();

      throw new Error(
        'Your profile record is not ready yet. Please contact Deeksha Consultancy.'
      );
    }

    if (profile.role !== 'freelancer') {
      await client.auth.signOut();

      throw new Error(
        'This email is registered as a different account type. Use the matching login.'
      );
    }

    if (profile.account_status !== 'approved') {
      await client.auth.signOut();

      throw new Error(
        'Your freelancer account is awaiting administrator approval.'
      );
    }

    return profile;
  }

  if (!client) {
    message(
      'Supabase is not configured. Check supabase-config.js.',
      'error'
    );
    return;
  }

  $('authTabs')
    .querySelectorAll('button')
    .forEach(button => {
      button.addEventListener('click', () => {
        setMode(button.dataset.mode);
      });
    });

  $('loginForm').addEventListener('submit', async event => {
    event.preventDefault();

    const button = $('submitButton');
    button.disabled = true;

    try {
      const email = $('email').value.trim();
      const password = $('password').value;

      if (mode === 'register') {
        const name = $('fullName').value.trim();

        if (!name) {
          throw new Error('Enter your full name.');
        }

        if (password !== $('confirmPassword').value) {
          throw new Error('The passwords do not match.');
        }

        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              role: 'freelancer'
            }
          }
        });

        if (error) throw error;

        if (data.session && data.user) {
          message(
            'Registration submitted. Your account will be available after administrator approval. Check your email if confirmation is required.',
            'success'
          );
        } else {
          message(
            'Registration received. Check your email to confirm your account, then wait for administrator approval.',
            'success'
          );
        }

        return;
      }

      const { data, error } = await client.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      await checkFreelancer(data.user);

      window.location.replace('index.html');

    } catch (err) {
      message(
        err.message || 'Unable to complete your request.',
        'error'
      );
    } finally {
      button.disabled = false;
    }
  });

  $('forgotButton').addEventListener('click', () => {
    show('resetForm');
    $('authTabs').classList.add('hidden');

    $('authHeading').textContent = 'Reset your password';
    $('authIntro').textContent =
      'We will email you a secure password reset link.';

    $('resetEmail').value = $('email').value;

    message('');
  });

  $('backToLogin').addEventListener('click', () => {
    setMode('login');
    $('authTabs').classList.remove('hidden');
  });

  $('resetForm').addEventListener('submit', async event => {
    event.preventDefault();

    const email = $('resetEmail').value.trim();

    try {
      const redirectTo =
        `${location.origin}${location.pathname}?recovery=1`;

      const { error } = await client.auth.resetPasswordForEmail(
        email,
        { redirectTo }
      );

      if (error) throw error;

      message(
        'If an account exists for this email, a password reset link has been sent.',
        'success'
      );

    } catch (err) {
      message(err.message, 'error');
    }
  });

  $('newPasswordForm').addEventListener('submit', async event => {
    event.preventDefault();

    const password = $('newPassword').value;

    if (password !== $('newPasswordConfirm').value) {
      message('The passwords do not match.', 'error');
      return;
    }

    try {
      const { error } = await client.auth.updateUser({
        password
      });

      if (error) throw error;

      message(
        'Password updated. You can now log in.',
        'success'
      );

      setMode('login');

    } catch (err) {
      message(err.message, 'error');
    }
  });

  setMode('login');

  client.auth.onAuthStateChange(event => {
    if (
      event === 'PASSWORD_RECOVERY' ||
      new URLSearchParams(location.search).get('recovery') === '1'
    ) {
      $('authTabs').classList.add('hidden');

      $('authHeading').textContent = 'Choose a new password';
      $('authIntro').textContent =
        'Set a new password for your Freelancer account.';

      show('newPasswordForm');
    }
  });

  (async () => {
    const params = new URLSearchParams(location.search);

    if (params.get('recovery') === '1') {
      $('authTabs').classList.add('hidden');

      $('authHeading').textContent = 'Choose a new password';
      $('authIntro').textContent =
        'Set a new password for your Freelancer account.';

      show('newPasswordForm');
      return;
    }

    try {
      const {
        data: { session }
      } = await client.auth.getSession();

      if (session?.user) {
        const { data: profile } = await client
          .from('profiles')
          .select('role,account_status')
          .eq('id', session.user.id)
          .maybeSingle();

        if (
          profile?.role === 'freelancer' &&
          profile.account_status === 'approved'
        ) {
          window.location.replace('index.html');
        }
      }

    } catch (_) {
      // User can still sign in manually.
    }
  })();

})();