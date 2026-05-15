import { checkGitHubActivity } from './services/github.js';

// Eklenti yüklendiğinde alarm oluştur
chrome.runtime.onInstalled.addListener(() => {
  // Her 4 saatte bir kontrol et (periodInMinutes: 240)
  chrome.alarms.create("checkActivity", { periodInMinutes: 240 });
  console.log("NeuralPush: Nöronal bağ kuruldu, arka plan takibi aktif.");
});

// Alarm tetiklendiğinde
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "checkActivity") {
    await performActivityCheck();
  }
});

async function performActivityCheck() {
  chrome.storage.local.get(["username", "lastCommitDate", "streak"], async (result) => {
    const { username, lastCommitDate, streak = 0 } = result;
    
    if (!username) return; // Kullanıcı adı yoksa kontrol etme

    const today = new Date().toISOString().split('T')[0];
    
    // Eğer bugün zaten commit attıysa kontrol etmeye gerek yok
    if (lastCommitDate === today) return;

    try {
      const hasActivity = await checkGitHubActivity(username);
      
      if (hasActivity) {
        // Bugün başarılı
        chrome.storage.local.set({ 
          lastCommitDate: today,
          streak: streak + 1
        });
        console.log("NeuralPush: Kullanıcı bugün aktif, streak güncellendi.");
      } else {
        // Bugün commit yok, uyarı gönder!
        const hour = new Date().getHours();
        
        // Akşam 18:00'den sonraysa agresif bildirim gönder
        if (hour >= 18) {
          chrome.notifications.create({
            type: "basic",
            iconUrl: chrome.runtime.getURL("vite.svg"), // Geçici ikon
            title: "Zinciri Kırıyorsun! 🚨",
            message: "Nöronların zayıflıyor! Bugün henüz GitHub'a kod yollamadın. Hemen terminale geç!",
            priority: 2,
            requireInteraction: true
          });
        }
      }
    } catch (error) {
      console.error("NeuralPush: Aktivite kontrolünde hata", error);
    }
  });
}
