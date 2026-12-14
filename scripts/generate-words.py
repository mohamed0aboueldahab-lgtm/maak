import asyncio, json, os, re, sys

os.chdir('/tmp/maak')
import edge_tts

# كل كلمات عبارات التطبيق + أكثر الكلمات استخدامًا في الكلام اليومي
src = open('src/data/phrases.ts', encoding='utf-8').read()
texts = re.findall(r"text: '([^']+)'", src)
quick_block = src.split('QUICK_MESSAGES')[1]
texts += re.findall(r"^\s+'([^']+)',?$", quick_block, re.M)

COMMON = """أنا أنت هو هي نحن هم نعم لا من فضلك شكرا شكرًا آسف عفوًا مرحبا مرحبًا أهلا أهلًا صباح الخير مساء الخير
مع السلامة إلى لقاء قريب باي كيف حالك حالك بخير تمام ok طيب حسنا ماشي
أريد أريدك أحتاج تحتاج عندي عندك معي معك ليس لا يوجد هناك هنا أين متى لماذا كيف كم بكم هذا هذه ذلك تلك
ماء طعام أكل شرب حمام مستشفى طبيب دواء صيدلية مدرسة جامعة عمل بيت منزل شارع سيارة تاكسي أتوبيس قطار مطار
أم أب أخ أخت ابن ابنة زوجة زوج صديق صديقة أسرة عائلة ولد بنت رجل امرأة طفل
اليوم غدا غدًا أمس الآن بعد قبل صباح ظهر مساء ليل ساعة دقيقة يوم أسبوع شهر سنة
مساعدة مساعدة! خطر طوارئ إسعاف شرطة مطافئ حريق ألم مرض تعبان متعب جوعان عطشان بارد حار
بطاقة نقدي فلوس سعر فاتورة حساب متجر سوق بقالة صيدلية مطعم قهوة شاي عصير خبز لحم دجاج سمك أرز
هاتف موبايل رقم رسالة مكالمة واتساب انترنت شحن بطارية
لغة إشارة صم أصم ضعيف السمع أسمع أسمعك أفهم أفهمك تكرار أعد ببطء بسرعة وضوح
ممكن لا يمكن موافق موافقة رفض انتظر استنى تعال اذهب خذ أعطني ساعدني ساعد ساعدني!
كبير صغير قليل كثير جديد قديم قريب بعيد سهل صعب جيد سيء جميل حزين سعيد
واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة
أول ثاني آخر كل بعض شيء أشياء مكان وقت شخص ناس""".split()

words = []
for t in texts + COMMON:
    for w in re.split(r'[\s،.!؟?:؛()]+', t):
        w = w.strip('«»"\'')
        if not w:
            continue
        if w not in words:
            words.append(w)

print('words', len(words))
os.makedirs('assets/words', exist_ok=True)


async def one(i, w):
    path = 'assets/words/w-%03d.mp3' % i
    if os.path.exists(path):
        return w, path
    try:
        comm = edge_tts.Communicate(w, 'ar-EG-SalmaNeural')
        await comm.save(path)
        return w, path
    except Exception as e:
        print('FAIL', w, str(e)[:80])
        return None


async def main():
    sem = asyncio.Semaphore(6)

    async def limited(i, w):
        async with sem:
            return await one(i, w)

    results = await asyncio.gather(*[limited(i, w) for i, w in enumerate(words)])
    manifest = {w: p for r in results if r for w, p in [r]}
    json.dump(manifest, open('/tmp/words_manifest.json', 'w'), ensure_ascii=False, indent=1)
    print('done', len(manifest))


asyncio.run(main())
