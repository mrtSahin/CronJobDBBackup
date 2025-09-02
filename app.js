const cron = require("node-cron");
const { exec } = require("child_process");
const moment = require("moment");
const path = require('path');
const fs = require("fs");


const backupDir = "C:\\Users\\yildi\\Desktop\\mongodbyedek"; // yedeklerin tutulacağı klasör yolu


const mongoDumpDir = "C:/Program Files/MongoDB/Server/8.0/bin/mongodump.exe" // MongoDB Command Line Database Tools kurulumu ile gerekli yola konulan mongodump.exe nin dosya yolu.veri tabanı yedeği bu mongodump.exe ile gerçekleştirilecek
// MongoDB Command Line Database Tools kurulumu videosu: https://www.youtube.com/watch?v=hdHRHBhvo9Y
const mongoDbUri = "mongodb://localhost:27017" // veritabanı bağlantı uzantısı
 
const createBackup = async () => { // yedek alma işleminin yapıldığı fonksiyon
    const backupName = moment().format("DDMMYY_ssmmHH") // yedeğin bulunacağı dosyanın ismi
    const backupPath = `${backupDir}\\${backupName}`; // yedeğin tutulacağı tam yol

    // cmd de çalıştırılacak komut
    const command = `"${mongoDumpDir}" --uri="${mongoDbUri}" --db=vscooter2 --out="${backupPath}" --gzip `; // dosya boyutunu küçültmek için dosyalar --gzip ile sıkıştırılarak saklanıyor
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`❌ Hata: ${error.message}`);
            return;
        }
        if (stderr) {
            console.error(`⚠ Hata çıktısı: ${stderr}`);
            return;
        }
        console.log(`✅ Yedekleme tamamlandı!`);
    });
}

const deleteOldBackups = async () => { // önceki yedeklerin silinmesi işleminin gerçekleştiği fonksiyon

    // sadece bir önceki dosyayı silmek için

    //const oneMinuteAgo = moment().subtract(1, "minutes").format("DDMMYY_ssmmHH");// bu kısım 
    //const filePath = path.join(backupDir, `${oneMinuteAgo}`);

    // if (fs.existsSync(filePath)) { 
    //     fs.rm(filePath, { recursive: true, force: true }, (err) => {
    //         if (err) {
    //             console.error(`❌ Klasör silinirken hata oluştu: ${err.message}`);
    //         } else {
    //             console.log(`✅ Klasör silindi: ${filePath}`);
    //         }
    //     });
    //     console.log("Silindi:", filePath);
    // } else {
    //     console.log("Klasör bulunamadı:", filePath);
    // }


    // yedeklerin alındığı klasörün içini tamamen temizlemek için

    if (fs.existsSync(backupDir)) { // yedeklerin tutulduğu klasör içerisindeki bütün dosyaların silinmesi işlemi
        fs.readdirSync(backupDir).forEach(dosya => { // foreach ile bu dosya yolundaki tüm dosyalar tespit ediliyor ve siliniyor
            const fullPath = path.join(backupDir, dosya);
            fs.rmSync(fullPath, { recursive: true, force: true }, (err) => {
                if (err) {
                    console.error(`❌ Klasör temizlenirken hata oluştu: ${err.message}`);
                } else {
                    console.log(`📂 Klasör temizlendi: ${filePath}`);
                }
            });
        });
    }

}
cron.schedule("*/1 * * * *", async () => { // cronjob ile işlemler periyodik olarak gerçekleştiriliyor
// 0 2 * * */1  hergün saat 02.00 da çalışır
    // işlemler çakışmaması ve birbirini engellemesi için asenkron olarak çalıştırılıyor
    await deleteOldBackups()
    await createBackup()

})