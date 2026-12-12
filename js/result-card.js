// Готовая матрица QR (уровень M) для https://darkwhitezero.github.io/hyperpop-2021/#quiz.
// Рисуем модули целыми пикселями, оставляя поля в четыре модуля для сканера.
const quizQr = [
    '111111101111011110101001001111111',
    '100000100010111000110000001000001',
    '101110100000101001111100101011101',
    '101110101111100011010011101011101',
    '101110101101100011010101101011101',
    '100000101110111101001000101000001',
    '111111101010101010101010101111111',
    '000000001100001001011110000000000',
    '100010111001000101001110011111001',
    '000010000001001101100101010001100',
    '010111110100111110100001111001010',
    '010011010101110010010100011000000',
    '111111110101110010011101001011010',
    '101110011010101000111101100100000',
    '101010110001001100100111011110010',
    '010100000111010111110101011110000',
    '101000110000011001000110101011010',
    '001011010001110110100011010001110',
    '100110111000000101001011000101010',
    '111001010101110101101100000100011',
    '100101100010110000110110011111000',
    '100010000101000011000011110100110',
    '001001101101111011001101010101010',
    '000111001100111001100110000110011',
    '111011101000010111001110111110011',
    '000000001111111111000001100010110',
    '111111101000101110100110101011000',
    '100000100000011110010100100010011',
    '101110101010110110001110111111000',
    '101110100010100000100011101111100',
    '101110100100010101101101001110000',
    '100000100001010111001100111000000',
    '111111101011001001010110101001001',
];

function drawQuizQr(ctx, x, y) {
    const size = 4;
    const side = (quizQr.length + 8) * size;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, side, side);
    ctx.fillStyle = '#060a18';
    quizQr.forEach((row, i) => {
        for (let j = 0; j < row.length; j++) {
            if (row[j] === '1') ctx.fillRect(x + (j + 4) * size, y + (i + 4) * size, size, size);
        }
    });
}

function drawBackdrop(ctx, width, height) {
    ctx.fillStyle = '#080d20';
    ctx.fillRect(0, 0, width, height);
    for (const [x, y, color] of [[0, 0, '#1762ac'], [width, height, '#8e276a']]) {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, width * 0.6);
        glow.addColorStop(0, color);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = '#a4ceff13';
    for (let x = 0; x < width; x += 36) ctx.fillRect(x, 0, 1, height);
    for (let y = 0; y < height; y += 36) ctx.fillRect(0, y, width, 1);
    ctx.fillStyle = '#01041621';
    for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
}

function drawVinyl(ctx, x, y, radius) {
    ctx.save();
    ctx.translate(x, y);
    const sheen = ctx.createConicGradient(-0.4, 0, 0);
    ['#050a19', '#335880', '#0b1129', '#090c1d', '#754063', '#050a19',
        '#0b1125', '#496985', '#0b1129', '#321d42', '#050a19'].forEach((color, i) => {
        sheen.addColorStop(i / 10, color);
    });
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fill();
    for (let r = radius; r > radius * 0.29; r -= 4) {
        ctx.strokeStyle = r === radius ? '#95ceff' : '#bedbff35';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 2 * Math.PI);
        ctx.stroke();
    }
    ctx.restore();
}

function drawResult(ctx, result) {
    const { score, total, title, missed } = result;
    drawBackdrop(ctx, 1080, 600);
    const neon = ctx.createLinearGradient(0, 0, 530, 0);
    neon.addColorStop(0, '#9deaff');
    neon.addColorStop(1, '#ff91d4');
    const holo = ctx.createLinearGradient(435, 0, 965, 0);
    ['#6ffff0', '#9ad9ff', '#ff97de', '#ffe399'].forEach((color, i) => holo.addColorStop(i / 3, color));
    const metals = { 7: '#ffb483', 8: '#dce6fa', 9: '#ffda73', 10: holo };
    const accent = metals[score] || (score < 4 ? '#b1c7dc' : '#c79aff');
    const mono = '"JetBrains Mono", Consolas, monospace';
    const display = 'Unbounded, Arial, sans-serif';

    ctx.fillStyle = neon;
    ctx.font = '900 40px ' + display;
    ctx.fillText('HYPERPOP-2021', 52, 70);
    ctx.fillStyle = '#ffa7da';
    ctx.font = '700 24px ' + mono;
    ctx.textAlign = 'right';
    ctx.fillText('// УГАДАЙ ТРЕК', 1028, 67);
    ctx.fillStyle = '#badfff68';
    ctx.fillRect(52, 99, 976, 1);
    ctx.fillRect(52, 398, 784, 1);

    drawVinyl(ctx, 222, 250, 133);
    ctx.textAlign = 'center';
    ctx.shadowColor = '#040917';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 70px ' + display;
    ctx.fillText(score + '/' + total, 222, 276, 298);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = '700 44px Arial, sans-serif';
    ctx.fillText(score >= 7 ? '★' : '✦', 429, 202);
    ctx.font = '900 38px ' + display;
    ctx.fillText(title.toUpperCase(), 488, 201, 540);
    for (let i = 0; i < total; i++) {
        ctx.fillStyle = i < score ? accent : '#36405a';
        ctx.fillRect(432 + i * 58, 229, 51, 8);
    }
    ctx.font = '700 29px ' + mono;
    ctx.fillStyle = '#f3f6ff';
    ctx.fillText(String(score).padStart(2, '0') + '  Угадано', 432, 292);
    ctx.fillText(String(missed).padStart(2, '0') + '  Не угадано', 432, 344);

    ctx.font = '700 28px ' + display;
    ctx.fillText('А ты помнишь гиперпоп 2021 года?', 52, 476, 770);
    ctx.fillStyle = '#9ad9ff';
    ctx.font = '700 27px ' + mono;
    ctx.fillText('darkwhitezero.github.io/hyperpop-2021', 52, 531, 770);
    drawQuizQr(ctx, 864, 398);
}

async function createResultCard(result) {
    // Без сети браузер нарисует текст системными шрифтами из тех же списков.
    try {
        const fonts = Promise.all([
            document.fonts.load('900 38px Unbounded', 'ГИПЕРПОП'),
            document.fonts.load('700 28px Unbounded', 'А ты помнишь'),
            document.fonts.load('700 29px "JetBrains Mono"', 'Угадано 2021'),
        ]);
        // Медленное соединение не должно надолго блокировать повторную игру.
        await Promise.race([fonts, new Promise(resolve => setTimeout(resolve, 2500))]);
    } catch {
        // Недоступность веб-шрифта не должна мешать скачиванию.
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 600;
    drawResult(canvas.getContext('2d'), result);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('Не удалось создать PNG');
    return png;
}
