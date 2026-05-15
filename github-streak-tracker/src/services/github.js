export const checkGitHubActivity = async (username) => {
  try {
    const response = await fetch(`https://api.github.com/users/${username}/events/public`);
    if (!response.ok) throw new Error("Kullanıcı bulunamadı");
    
    const events = await response.json();
    const today = new Date().toISOString().split('T')[0];

    // Bugün PushEvent (commit) veya CreateEvent (repo/branch) yapılmış mı?
    const hasActivity = events.some(event => 
      (event.type === 'PushEvent' || event.type === 'CreateEvent') && 
      event.created_at.startsWith(today)
    );

    return hasActivity;
  } catch (error) {
    console.error("Hata:", error);
    return false;
  }
};
