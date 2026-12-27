# Marketing Studio

Marketing Studio, Türkçe bir dijital pazarlama planlama prototipidir. Marka yolculuğu; Marka Stratejisi, Performans Pazarlaması, Sosyal Medya Yönetimi, SEO/SEM/GEO, Kreatif & İçerik, Yapay Zekâ Pazarlaması, Veri & Analitik, CRM & E-posta, Büyüme Pazarlaması ve Web & Dijital Deneyim olmak üzere 10 çalışma alanından oluşur.

## Öğretmenin bilgisayarında çalıştırma

Projeyi ZIP olarak indirin veya GitHub deposunu klonlayın. Node.js, npm ya da ek paket kurmanız gerekmez; proje statik HTML, CSS ve JavaScript dosyalarından oluşur. Python 3 yüklü olmalıdır.

1. Terminal/Komut İstemi'nde `index.html` dosyasının bulunduğu `marketing-studio` klasörüne geçin.
2. Şu komutu çalıştırın:

   ```bash
   python3 -m http.server 8892
   ```

   Windows'ta `python` komutu kullanılabilir:

   ```powershell
   py -m http.server 8892
   ```

3. Tarayıcıda `http://localhost:8892/` adresini açın. My Studio için `http://localhost:8892/my-studio.html` adresine gidin.
4. Sunucuyu durdurmak için terminalde `Ctrl+C` tuşlarına basın.

HTML dosyasını doğrudan çift tıklayarak açmak yerine yerel sunucuyu kullanın; GREEN FORM örnek içeriği ayrı bir JSON dosyasından yüklenir.

## GREEN FORM örnek projesi

Salt okunur örnek proje, `examples/green-form-project.public.json` dosyasından yüklenir. Ana sayfadaki Seçili Projeler bölümünden veya `my-studio.html?view=projects&example=green-form` adresinden açılabilir. Görüntüleme kişisel tarayıcı kayıtlarını kullanmaz ve değiştirmez.

GREEN FORM kurgusal bir vaka çalışmasıdır. Araştırma notları manuel girilmiştir, bağımsız olarak yeniden doğrulanmamıştır. Dosyada gerçekleşmiş reklam harcaması, satış veya analitik sonucu yoktur; bütçe planlama girdisidir. A/B testi bir plandır, sonuç değildir. Persona adları anonimleştirilmiştir. Sağlanan yedekte GREEN FORM logosu veya yüklenmiş marka görseli bulunmadığından örnek için görsel uydurulmamıştır.

## Kayıtlar ve yayın

Kişisel My Studio çalışmaları sunucuya aktarılmaz; tarayıcıda yerel olarak tutulur ve cihazlar arasında otomatik eşitlenmez. Kişisel yedekleri ve QA ekran görüntülerini herkese açık depoya eklemeyin. `.gitignore`, `screenshots/`, `archive/`, özel yedekleri ve kimlik bilgisi dosyalarını dışarıda bırakır; yalnızca gözden geçirilmiş örnek JSON dosyası izinlidir.

Site göreli dosya yolları kullandığı için GitHub Pages ile uyumludur. GitHub Pages için `main` dalı ve depo kökü seçilebilir. `assets/` içindeki görsellerin kaynak/lisans bilgileri henüz doğrulanmadı; herkese açık yayından önce `ASSET_RIGHTS_REVIEW.md` içindeki kontrol tamamlanmalıdır.
