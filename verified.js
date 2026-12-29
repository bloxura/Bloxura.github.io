(() => {
  const originalProfilePage = profilePage;

  profilePage = async function (nick) {
    await originalProfilePage(nick);

    const heading = document.querySelector(
      '#page-content .profile-heading h1'
    );

    if (!heading) return;

    try {
      const { data, error } = await db
        .from('profiles')
        .select('is_verified')
        .eq('nick', nick)
        .maybeSingle();

      if (error) throw error;
      if (!data?.is_verified) return;

      const badge = document.createElement('span');
      badge.textContent = '✓';
      badge.title = 'LWK Verified';
      badge.setAttribute('aria-label', 'LWK Verified');

      Object.assign(badge.style, {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '19px',
        height: '19px',
        marginLeft: '8px',
        borderRadius: '50%',
        background: '#1689e8',
        color: '#fff',
        fontSize: '13px',
        fontWeight: 'bold',
        verticalAlign: 'middle'
      });

      heading.appendChild(badge);
    } catch (error) {
      console.error('LWK Verified:', error);
    }
  };
})();
