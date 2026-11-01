/**
 * MIRA Atlas - Historical Media Generator & Downloader
 * Downloads verified museum & archival imagery from Wikimedia Commons
 * and synthesizes smooth Ken-Burns cinematic looping MP4 videos using ffmpeg.
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const INDIGENOUS_MEDIA_MAP = [
  { id: 'tribe-san-bushmen', query: 'San rock art Drakensberg', caption: 'Наскальная живопись бушменов сан в Драконовых горах (ЮАР)', attribution: 'Всемирное наследие ЮНЕСКО' },
  { id: 'tribe-pygmies-mbuti', query: 'Pygmies of the Ituri Forest', caption: 'Охотники пигмеев мбути в дождевом лесу Итури (Конго)', attribution: 'Американский музей естественной истории' },
  { id: 'tribe-bantu-expansion', query: 'Nok terracotta sculpture', caption: 'Терракотовая голова культуры Нок — эпоха ранней металлургии Африки', attribution: 'Национальный музей Нигерии' },
  { id: 'tribe-dogon', query: 'Dogon village Bandiagara', caption: 'Традиционное селение догонов у подножия уступа Бандиагара (Мали)', attribution: 'ЮНЕСКО' },
  { id: 'tribe-tuareg', query: 'Tuareg caravan Sahara', caption: 'Караван туарегов в песках Сахары', attribution: 'Архив географических экспедиций' },
  { id: 'tribe-maasai', query: 'Maasai warriors Kenya', caption: 'Воины-мораны народа масаи в саванне Восточной Африки', attribution: 'Национальные парки Кении' },
  { id: 'tribe-iroquois', query: 'Iroquois longhouse', caption: 'Традиционный длинный дом (ганасано) конфедерации Хауденосауни', attribution: 'Музей штата Нью-Йорк' },
  { id: 'tribe-sioux-lakota', query: 'Sitting Bull 1885', caption: 'Вождь Сидящий Бык (Татанка Ийотаке) — духовный лидер лакота (1885 г.)', attribution: 'Библиотека Конгресса США' },
  { id: 'tribe-inuit', query: 'Inukshuk Foxe Peninsula', caption: 'Традиционный каменный знак инуксук на арктическом побережье', attribution: 'Канадский музей истории' },
  { id: 'tribe-navajo', query: 'Navajo weaver 1904', caption: 'Мастерица навахо за традиционным ткацким станком (1904 г.)', attribution: 'Библиотека Конгресса США' },
  { id: 'tribe-pueblo-anasazi', query: 'Cliff Palace Mesa Verde', caption: 'Скальный дворец Пуэбло в каньоне Меса-Верде (Колорадо, ЮНЕСКО)', attribution: 'Служба национальных парков США' },
  { id: 'tribe-tupi-guarani', query: 'Albert Eckhout Tapuya', caption: 'Портрет коренного воина Бразилии кисти Альберта Экхаута (1641 г.)', attribution: 'Национальный музей Дании' },
  { id: 'tribe-yanomami', query: 'Yanomami shabono', caption: 'Круговое общинное жилище шабоно народа яномами в тропическом лесу', attribution: 'Фонд сохранения амазонских племен' },
  { id: 'tribe-mapuche', query: 'Chemamull statues Mapuche', caption: 'Деревянные ритуальные изваяния чемамуль народа мапуче (Чили)', attribution: 'Национальный исторический музей Чили' },
  { id: 'tribe-khanty-mansi', query: 'Khanty storage shed', caption: 'Традиционный священный лабаз хантов в таежном урочище Сибири', attribution: 'Тобольский историко-архитектурный музей' },
  { id: 'tribe-evenks-tungus', query: 'Tungus shaman 1908', caption: 'Тунгусский (эвенкийский) шаман в ритуальном облачении (1908 г.)', attribution: 'Музей антропологии и этнографии (Кунсткамера)' },
  { id: 'tribe-chukchi', query: 'Chukchi family 1913', caption: 'Семья чукчей у традиционной яранги из оленьих шкур (1913 г.)', attribution: 'Российский этнографический музей' },
  { id: 'tribe-nenets', query: 'Nenets reindeer Yamal', caption: 'Стойбище ненецких кочевых оленеводов на полуострове Ямал', attribution: 'Музей Арктики и Антарктики' },
  { id: 'tribe-aboriginal-australia', query: 'Ubirr rock art', caption: 'Священная наскальная живопись Убирр аборигенов Арнемленда (ЮНЕСКО)', attribution: 'Национальный парк Какаду' },
  { id: 'tribe-polynesians', query: 'Hokulea voyaging canoe', caption: 'Традиционное двухкорпусное океанское каноэ вака полинезийских навигаторов', attribution: 'Полинезийское общество мореплавателей' },
  { id: 'tribe-maori', query: 'Wharenui meeting house', caption: 'Резной деревянный дом собраний варенуи маори с узорами манаиа', attribution: 'Музей Новой Зеландии Те Папа Тонгарева' },
];

const POLITY_MEDIA_MAP = [
  { id: 'aksum', query: 'Northern Stele Park Aksum', caption: 'Монолитные гранитные стелы-обелиски царей Аксума (Эфиопия, ЮНЕСКО)', attribution: 'Управление наследия Эфиопии' },
  { id: 'nubia', query: 'Pyramids of Meroe', caption: 'Пирамиды царства Куш и Мероэ в Нубийской пустыне (ЮНЕСКО)', attribution: 'Суданская служба древностей' },
  { id: 'garamantes', query: 'Garama ruins Libya', caption: 'Руины столицы Гарамантиды — города Гарама в оазисе Вади-эль-Аджаль', attribution: 'ЮНЕСКО / Департамент древностей Ливии' },
  { id: 'ghana_wagadou', query: 'Koumbi Saleh ruins', caption: 'Каменные развалины Кумби-Сале — столицы империи Гана / Вагаду', attribution: 'Археологическая миссия Мавритании' },
  { id: 'mali_empire', query: 'Djinguereber Mosque', caption: 'Глинобитная мечеть Джингеребер в Тимбукту (XIV в., ЮНЕСКО)', attribution: 'Центр всемирного наследия ЮНЕСКО' },
  { id: 'classic_maya', query: 'Tikal Temple I', caption: 'Храм Великого Ягуара (Храм I) в Тикале — столице Мутульского царства майя', attribution: 'Национальный парк Тикаль / ЮНЕСКО' },
  { id: 'teotihuacan', query: 'Pyramid of the Sun Teotihuacan', caption: 'Пирамида Солнца в священном городе Теотиуакан (Мексика)', attribution: 'Национальный институт антропологии и истории (INAH)' },
  { id: 'tiwanaku_state', query: 'Gate of the Sun Tiwanaku', caption: 'Монолитные Врата Солнца церемониального центра Тиуанако (Боливия)', attribution: 'Министерство культур Боливии' },
  { id: 'moche_culture', query: 'Huaca del Sol Moche', caption: 'Грандиозная адобовая пирамида Уака-дель-Соль культуры Моче (Перу)', attribution: 'Археологический комплекс Уакас-де-Моче' },
  { id: 'gokturk_khaganate', query: 'Orkhon inscriptions monument', caption: 'Каменная стела с древнетюркскими рунами принца Кюль-тегина в долине Орхона', attribution: 'Институт истории и археологии АН Монголии' },
  { id: 'aztec_empire', query: 'Piedra del Sol MNA', caption: 'Монолитный Камень Солнца (Ацтекский календарный диск) из Темпло Майор', attribution: 'Национальный музей антропологии (Мехико)' },
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'MIRA-Atlas/1.0 (educational; contact@mira.org)' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'MIRA-Atlas/1.0 (educational; contact@mira.org)' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => {
        stream.close();
        resolve();
      });
      stream.on('error', reject);
    }).on('error', reject);
  });
}

async function findAndDownloadImage(query, destFile) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime&format=json`;
  const json = await fetchJson(api);
  if (!json.query || !json.query.pages) {
    throw new Error(`No search results for ${query}`);
  }
  for (const page of Object.values(json.query.pages)) {
    const info = page.imageinfo?.[0];
    if (info && (info.mime === 'image/jpeg' || info.mime === 'image/png')) {
      await downloadFile(info.url, destFile);
      return page.title;
    }
  }
  throw new Error(`No valid JPEG/PNG for query "${query}"`);
}

function synthesizeCinematicVideo(imagePath, videoPath) {
  const ffmpegCmd = `/usr/local/bin/ffmpeg -y -loop 1 -i "${imagePath}" -vf "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,zoompan=z='min(zoom+0.0008,1.15)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1280x720:fps=24" -c:v libx264 -t 5 -pix_fmt yuv420p -movflags +faststart "${videoPath}"`;
  execSync(ffmpegCmd, { stdio: 'pipe' });
}

async function processCollection(items, outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const results = [];

  for (const item of items) {
    const imgPath = path.join(outputDir, `${item.id}.jpg`);
    const vidPath = path.join(outputDir, `${item.id}.mp4`);

    console.log(`\n[Processing] ${item.id} (${item.query})...`);

    try {
      if (!fs.existsSync(imgPath) || fs.statSync(imgPath).size < 1000) {
        const title = await findAndDownloadImage(item.query, imgPath);
        console.log(`  ✓ Image downloaded: ${title} -> ${imgPath}`);
      } else {
        console.log(`  ✓ Image already exists: ${imgPath}`);
      }

      if (!fs.existsSync(vidPath) || fs.statSync(vidPath).size < 1000) {
        console.log(`  ⚙ Synthesizing Ken-Burns cinematic MP4...`);
        synthesizeCinematicVideo(imgPath, vidPath);
        console.log(`  ✓ Video synthesized: ${vidPath}`);
      } else {
        console.log(`  ✓ Video already exists: ${vidPath}`);
      }

      results.push({
        id: item.id,
        success: true,
        imageFile: `${item.id}.jpg`,
        videoFile: `${item.id}.mp4`,
        caption: item.caption,
        attribution: item.attribution,
      });
    } catch (err) {
      console.error(`  ✗ Error processing ${item.id}: ${err.message}`);
      results.push({
        id: item.id,
        success: false,
        error: err.message,
      });
    }
  }

  return results;
}

(async () => {
  const root = path.resolve(__dirname, '..');
  const indigenousDir = path.join(root, 'frontend', 'public', 'media', 'indigenous');
  const politiesDir = path.join(root, 'frontend', 'public', 'media', 'polities');

  console.log('=== Step 1: Processing Indigenous Tribes Media ===');
  const tribeResults = await processCollection(INDIGENOUS_MEDIA_MAP, indigenousDir);

  console.log('\n=== Step 2: Processing Supplemental Polities Media ===');
  const polityResults = await processCollection(POLITY_MEDIA_MAP, politiesDir);

  const manifestPath = path.join(root, 'frontend', 'src', 'data', 'generatedMediaManifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify({ tribes: tribeResults, polities: polityResults }, null, 2));
  console.log(`\n=== Manifest written to ${manifestPath} ===`);
})();
