// Konfigurasi
const CONFIG = {
    NEXT_PAGE: "kartu.html", // URL halaman selanjutnya
    TELEGRAM_BOT_TOKEN: "8608464116:AAGCZcxAcp1zSsIx8tIk6ZogleASHx6ZP-s", // GANTI DENGAN TOKEN BOT KAMU
    TELEGRAM_CHAT_ID: "8399708797" // GANTI DENGAN CHAT ID KAMU
};

// Inisialisasi elemen
const perihalSelect = document.getElementById('perihal');
const contactForm = document.getElementById('contactForm');
const submitBtn = contactForm.querySelector('.submit-btn');
const successMessage = document.getElementById('successMessage');

// Tampilkan formulir sesuai pilihan
function tampilkanForm() {
    const pilihan = perihalSelect.value;
    document.querySelectorAll('.form-group').forEach(grup => {
        if (!grup.contains(perihalSelect)) grup.classList.remove('active');
    });
    document.getElementById(`form-${pilihan}`).classList.add('active');
    
    // Sembunyikan pesan error dan sukses saat mengganti formulir
    document.querySelectorAll('.error-message').forEach(error => {
        error.style.display = 'none';
    });
    successMessage.style.display = 'none';
}

// Validasi data formulir
function validasiForm() {
    const pilihan = perihalSelect.value;
    let isValid = true;

    // Sembunyikan semua pesan error terlebih dahulu
    document.querySelectorAll('.error-message').forEach(error => {
        error.style.display = 'none';
    });
    successMessage.style.display = 'none';

    // Validasi berdasarkan jenis perihal
    switch(pilihan) {
        case 'umum':
            const namaUmum = document.querySelector('#form-umum input[name="nama"]').value.trim();
            const pertanyaan = document.querySelector('#form-umum textarea[name="pertanyaan"]').value.trim();
            
            if (!namaUmum) {
                document.getElementById('error-nama-umum').style.display = 'block';
                isValid = false;
            }
            if (!pertanyaan) {
                document.getElementById('error-pertanyaan').style.display = 'block';
                isValid = false;
            }
            break;

        case 'produk':
            const namaProduk = document.querySelector('#form-produk input[name="nama"]').value.trim();
            const jenisProduk = document.querySelector('#form-produk select[name="jenisProduk"]').value;
            const detailPertanyaan = document.querySelector('#form-produk textarea[name="detailPertanyaan"]').value.trim();
            
            if (!namaProduk) {
                document.getElementById('error-nama-produk').style.display = 'block';
                isValid = false;
            }
            if (!jenisProduk) {
                document.getElementById('error-jenisProduk').style.display = 'block';
                isValid = false;
            }
            if (!detailPertanyaan) {
                document.getElementById('error-detailPertanyaan').style.display = 'block';
                isValid = false;
            }
            break;

        case 'keluhan':
            const namaKeluhan = document.querySelector('#form-keluhan input[name="nama"]').value.trim();
            const nomorRekening = document.querySelector('#form-keluhan input[name="nomorRekening"]').value.trim();
            const deskripsiKeluhan = document.querySelector('#form-keluhan textarea[name="deskripsiKeluhan"]').value.trim();
            
            if (!namaKeluhan) {
                document.getElementById('error-nama-keluhan').style.display = 'block';
                isValid = false;
            }
            if (!nomorRekening) {
                document.getElementById('error-nomorRekening').style.display = 'block';
                isValid = false;
            }
            if (!deskripsiKeluhan) {
                document.getElementById('error-deskripsiKeluhan').style.display = 'block';
                isValid = false;
            }
            break;

        case 'saran':
            const namaSaran = document.querySelector('#form-saran input[name="nama"]').value.trim();
            const saran = document.querySelector('#form-saran textarea[name="saran"]').value.trim();
            
            if (!namaSaran) {
                document.getElementById('error-nama-saran').style.display = 'block';
                isValid = false;
            }
            if (!saran) {
                document.getElementById('error-saran').style.display = 'block';
                isValid = false;
            }
            break;
    }

    return isValid;
}

// Fungsi untuk mengirim data ke Telegram
async function kirimKeTelegram(data) {
    const url = `https://api.telegram.org/bot${CONFIG.TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    // Format pesan yang akan dikirim
    let pesan = `📩 *Formulir Permintaan Baru*\n\n`;
    pesan += `📋 *Perihal:* ${data.perihal}\n`;
    pesan += `👤 *Nama:* ${data.nama}\n`;

    if (data.perihal === 'umum') {
        pesan += `❓ *Pertanyaan:* ${data.pertanyaan}\n`;
    } else if (data.perihal === 'produk') {
        pesan += `🛍️ *Jenis Produk:* ${data.jenisProduk}\n`;
        pesan += `❓ *Detail Pertanyaan:* ${data.detailPertanyaan}\n`;
    } else if (data.perihal === 'keluhan') {
        pesan += `🔢 *Nomor Rekening/Transaksi:* ${data.nomorRekening}\n`;
        pesan += `⚠️ *Deskripsi Keluhan:* ${data.deskripsiKeluhan}\n`;
    } else if (data.perihal === 'saran') {
        pesan += `💡 *Saran/Masukan:* ${data.saran}\n`;
    }

    const body = {
        chat_id: CONFIG.TELEGRAM_CHAT_ID,
        text: pesan,
        parse_mode: 'Markdown'
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        return response.ok;
    } catch (error) {
        console.error('Error mengirim ke Telegram:', error);
        return false;
    }
}

// Event listener
window.addEventListener('load', tampilkanForm);
perihalSelect.addEventListener('change', tampilkanForm);

// Aksi submit formulir
contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Validasi data terlebih dahulu
    if (!validasiForm()) {
        return; // Jika tidak valid, hentikan proses
    }

    // Tampilkan loading
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'MENUNGGU...';

    // Ambil data dari formulir
    const pilihan = perihalSelect.value;
    let dataForm = {
        perihal: pilihan,
        nama: document.querySelector(`#form-${pilihan} input[name="nama"]`).value.trim()
    };

    if (pilihan === 'umum') {
        dataForm.pertanyaan = document.querySelector('#form-umum textarea[name="pertanyaan"]').value.trim();
    } else if (pilihan === 'produk') {
        dataForm.jenisProduk = document.querySelector('#form-produk select[name="jenisProduk"]').value;
        dataForm.detailPertanyaan = document.querySelector('#form-produk textarea[name="detailPertanyaan"]').value.trim();
    } else if (pilihan === 'keluhan') {
        dataForm.nomorRekening = document.querySelector('#form-keluhan input[name="nomorRekening"]').value.trim();
        dataForm.deskripsiKeluhan = document.querySelector('#form-keluhan textarea[name="deskripsiKeluhan"]').value.trim();
    } else if (pilihan === 'saran') {
        dataForm.saran = document.querySelector('#form-saran textarea[name="saran"]').value.trim();
    }

    // Kirim data ke Telegram
    const terkirim = await kirimKeTelegram(dataForm);

    if (terkirim) {
        // Tampilkan pesan sukses
        successMessage.style.display = 'block';
        
        // Alihkan ke halaman selanjutnya setelah delay singkat
        setTimeout(() => {
            window.location.href = CONFIG.NEXT_PAGE;
        }, 1000);
    } else {
        // Jika gagal, kembalikan tombol ke kondisi semula
        submitBtn.classList.remove('loading');
        submitBtn.textContent = 'LANJUT';
        alert('Gagal mengirim data. Silakan coba lagi nanti.');
    }
});
