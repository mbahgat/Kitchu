# يبني دليل المستخدم (عربي + إنجليزي) كملفات HTML جاهزة للطباعة PDF. التشغيل: python tools/build-guides.py
import os, base64, html, pathlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AS = os.path.join(ROOT, 'assets-tmp')
OUT = os.path.join(ROOT, 'assets-tmp', 'guide')
os.makedirs(OUT, exist_ok=True)
PHONE = '01112048833'
VER = '1.1'

def img(name, cap=''):
    p = os.path.join(AS, name + '.png')
    if not os.path.exists(p):
        return ''
    c = f'<figcaption>{cap}</figcaption>' if cap else ''
    return f'<figure><img src="{pathlib.Path(p).as_uri()}">{c}</figure>'

def logo(path):
    return pathlib.Path(os.path.join(ROOT, 'renderer', path)).as_uri()

L = {
 'ar': dict(dir='rtl', lang='ar', font="'Segoe UI','Tahoma',sans-serif", p='ar',
   title='دليل استخدام برنامج Kitchu', sub='تصميم المطابخ والدريسينج من الفكرة لحد الورشة', ver=f'الإصدار {VER}',
   by='تصميم وبرمجة: Mohamed Bahgat · 3D Designer', contact=f'للاستفسار: {PHONE}', toc='المحتويات', tip='نصيحة', note='ملاحظة', new='جديد في هذا الإصدار'),
 'en': dict(dir='ltr', lang='en', font="'Segoe UI','Arial',sans-serif", p='en',
   title='Kitchu User Guide', sub='Kitchen and dressing-room design, from idea to workshop', ver=f'Version {VER}',
   by='Designed and developed by Mohamed Bahgat · 3D Designer', contact=f'Contact: {PHONE}', toc='Contents', tip='Tip', note='Note', new='New in this version'),
}

# كل قسم: (id, عنوان ar, عنوان en, جسم ar, جسم en, صور (اسم بدون بادئة اللغة, تعليق ar, تعليق en))
S = []
def sec(ar_t, en_t, ar_b, en_b, imgs=()):
    S.append((ar_t, en_t, ar_b, en_b, imgs))

sec('أول ما تفتح البرنامج', 'First look',
 """<p>Kitchu برنامج لتصميم المطابخ والدريسينج (خشب وألوميتال). بيمشي معاك من أول المقاسات لحد قائمة التقطيع وأمر الشغل وعرض العميل.</p>
 <ul><li><b>فوق:</b> اسم المشروع، مطبخ / دريسينج، تراجع وإعادة، جديد / فتح / حفظ، عرض للعميل، المكتبة، أمر التشغيل، تقارير وتصدير، اللغة، والوضع الفاتح/الداكن.</li>
 <li><b>اليمين:</b> لوحة الإعدادات (خشب / ألوميتال). كل مرحلة ليها أقسام تتقفل وتتفتح.</li>
 <li><b>النص:</b> المشهد ثلاثي الأبعاد. لف بالماوس، وكبّر بالعجلة، وتحرّك بالزر الأوسط.</li>
 <li><b>تحت:</b> 6 مراحل: المقاس، الوحدات، الضلف، الخامات، التقطيع، التسعير.</li></ul>
 <p class="note"><b>ملاحظة:</b> البرنامج بيشتغل بدون إنترنت، وبيحفظ شغلك تلقائياً على الجهاز. استخدم زرار «حفظ» عشان تطلع نسخة ملف تحتفظ بيها.</p>""",
 """<p>Kitchu designs kitchens and dressing rooms (wood or aluminum). It takes you from the first measurements to the cut list, the work order and the client presentation.</p>
 <ul><li><b>Top bar:</b> project name, Kitchen / Dressing, undo and redo, New / Open / Save, Client view, Library, Work order, Reports and export, language, light/dark mode.</li>
 <li><b>Side panel:</b> settings (Wood / Aluminum). Each stage has collapsible sections.</li>
 <li><b>Center:</b> the 3D scene. Drag to orbit, scroll to zoom, middle button to pan.</li>
 <li><b>Bottom:</b> 6 stages: Size, Units, Doors, Materials, Cutting, Pricing.</li></ul>
 <p class="note"><b>Note:</b> the program works offline and saves your work automatically on the device. Use “Save” to export a project file you can keep.</p>""",
 [('01-kitchen', 'الشاشة الرئيسية: مطبخ شقة بالتصميم التلقائي', 'Main screen: an apartment kitchen made with auto design')])

sec('ارسم المساحة (Draw My Space)', 'Draw your space (Draw My Space)',
 """<p>ارسم الغرفة الأول عشان المطبخ يتركب على مقاسها الحقيقي.</p>
 <ul><li><b>غرفة:</b> اضغط على ركنين، أو اكتب العرض والطول بالسم واضغط Enter.</li>
 <li><b>حائط:</b> اضغط لنقطة البداية واكتب الطول لكل حائط. Esc لإنهاء السلسلة.</li>
 <li><b>شباك وباب:</b> اضغط على الحائط، وعدّل المقاس والارتفاع من اللوحة.</li>
 <li><b>💧 مصدر مياه و 🔥 مصدر غاز:</b> علامة على الحائط عند مكان الماسورة. البرنامج بيستخدمهم في التصميم التلقائي.</li>
 <li><b>استيراد من الكاد:</b> زرار «استيراد DXF من الكاد» بيحوّل الحوائط والشبابيك لرسم جاهز.</li>
 <li><b>صورة مرجعية:</b> ارفع صورة أو PDF للمخطط وارسم فوقها.</li></ul>
 <p>بعد الرسم اضغط «ابنِ الحوائط (Make it walls)». ولو الحوائط مقطّعة حتت حتت، اختار أطول حتة للمطبخ.</p>""",
 """<p>Draw the room first so the kitchen is built to the real measurements.</p>
 <ul><li><b>Room:</b> click two opposite corners, or type width and length and press Enter.</li>
 <li><b>Wall:</b> click the start point and type each wall length. Esc ends the chain.</li>
 <li><b>Window and door:</b> click a wall, then adjust size and height in the panel.</li>
 <li><b>💧 Water and 🔥 Gas:</b> markers on the wall where the pipes are. Auto design uses them.</li>
 <li><b>Import from CAD:</b> “Import DXF from CAD” turns walls and windows into a ready drawing.</li>
 <li><b>Reference image:</b> upload an image or PDF plan and draw on top.</li></ul>
 <p>When finished press “Make it walls”. If the walls are split into small pieces, pick the longest piece for the kitchen.</p>""",
 [('09-plan', 'محرر الرسم: الحوائط والباب والشباك ومصدر المياه والغاز', 'The drawing editor: walls, door, window, water and gas')])

sec('التصميم التلقائي للمطبخ', 'Auto-design a kitchen',
 """<p class="new"><b>جديد:</b> زرار «✨ صمّم لي مطبخ تلقائي» بيفتح منظر علوي بيسألك خطوة خطوة:</p>
 <ol><li><b>💧 مصدر المياه:</b> اضغط على الحائط عند مكانه.</li>
 <li><b>🔥 مصدر الغاز:</b> اضغط على الحائط عند مكانه (أو اتخطاه لو كهربا).</li>
 <li><b>🧱 حائط المطبخ:</b> اختياري، لو عايز تحدد الحائط الرئيسي بنفسك.</li>
 <li><b>المكونات:</b> بوتاجاز 5 أو 4 عيون، تلاجة، غسالة أطباق، غسالة ملابس، ميكروويف، وجناح L.</li></ol>
 <p>وبعدين «✨ صمّم المطبخ». المنطق:</p>
 <ul><li>الحوض عند مصدر المياه، وغسالة الأطباق والغسالة جنبه عشان الصرف.</li>
 <li>البوتاجاز أقرب مكان للغاز، وفوقه الشفاط.</li>
 <li>التلاجة بعيد عن الحوض والبوتاجاز، ومفيش أي وحدة بتتحط قدّام الأبواب.</li>
 <li>الوحدات العلوية بتتخطى الشبابيك، والميكروويف في علبة وفوقها ضلفة.</li></ul>
 <p>الرسالة اللي بتظهر بعد التصميم بتقولك إيه اتحط فين وإيه اللي ما اتسعش. تقدر تغيّر وتصمم تاني من غير ما تقفل النافذة.</p>""",
 """<p class="new"><b>New:</b> the “✨ Auto-design a kitchen” button opens a top view and asks you step by step:</p>
 <ol><li><b>💧 Water source:</b> click the wall where it is.</li>
 <li><b>🔥 Gas source:</b> click the wall where it is (or skip it for electric).</li>
 <li><b>🧱 Kitchen wall:</b> optional, to choose the main wall yourself.</li>
 <li><b>Components:</b> 5 or 4 burner cooker, fridge, dishwasher, washing machine, microwave, and an L wing.</li></ol>
 <p>Then press “✨ Design the kitchen”. The logic:</p>
 <ul><li>The sink goes at the water source, with the dishwasher and washer beside it for drainage.</li>
 <li>The cooker goes nearest the gas, with the hood above it.</li>
 <li>The fridge stays away from the sink and cooker, and nothing is placed in front of a door.</li>
 <li>Wall units skip windows, and the microwave sits in its own box with a door above.</li></ul>
 <p>The message after the design tells you what went where and what did not fit. You can change options and design again without closing the window.</p>""",
 [('07-wizard', 'خطوات التصميم التلقائي: المياه والغاز والمكونات', 'Auto-design steps: water, gas and components'),
  ('08-wizard-done', 'النتيجة بتظهر في اللوحة', 'The result message appears in the panel')])

sec('الوحدات والمكتبة', 'Units and the library',
 """<p>مرحلة «الوحدات» فيها وحدات سفلية وعلوية بالمقاس والنوع: ضلف، أدراج (2/3/4)، درج + ضلفة، حوض، زجاج، رفوف مفتوحة، عمود تخزين، عمود فرن + ميكروويف، شفاط، وحدات زاوية L.</p>
 <ul><li><b>المكتبة (Library):</b> أجهزة جاهزة بمقاسات حقيقية: تلاجة، بوتاجاز 60 و90، غسالات، فرن مدمج، ميكروويف، شفاطات، وإضاءة وسجادة.</li>
 <li><b>ارسم وحدة بإيدك:</b> بخطوط مستقيمة وكيرفات لأي شكل مخصوص.</li>
 <li><b>الطبقة التانية (Loft):</b> وحدات فوق العلوي لحد السقف، وتقدر تخليها بارزة عن العلوي (مثلاً 10 سم).</li>
 <li><b>علبة الشفاط:</b> جنبين وواجهة خشب بتغطي المدخنة.</li>
 <li><b>الحوض:</b> بيظهر بحوض ستانلس وخلاط فوق الرخامة، وتحته ضلف مقفولة.</li></ul>
 <p class="tip"><b>نصيحة:</b> اضغط على أي وحدة في المشهد لتعديل مقاسها أو نوعها، أو تحريكها ولفها، أو إخفاء الرخامة بتاعتها.</p>""",
 """<p>The “Units” stage holds base and wall units with size and type: doors, drawers (2/3/4), drawer + door, sink, glass, open shelves, pantry column, oven + microwave column, hood, and L corner units.</p>
 <ul><li><b>Library:</b> ready appliances with real sizes: fridge, 60 and 90 cm cookers, washers, built-in oven, microwave, hoods, lights and rug.</li>
 <li><b>Draw your own unit:</b> straight lines and curves for any custom shape.</li>
 <li><b>Second tier (Loft):</b> units above the wall units up to the ceiling. They can project beyond the wall units (for example 10 cm).</li>
 <li><b>Hood box:</b> two sides and a wood front hiding the chimney.</li>
 <li><b>Sink:</b> shown with a stainless bowl and tap on the worktop, with closed doors below.</li></ul>
 <p class="tip"><b>Tip:</b> click any unit in the scene to change its size or type, move and rotate it, or hide its countertop.</p>""",
 [('02-units', 'مرحلة الوحدات', 'The Units stage')])

sec('الضلف والمقابض والإضاءة', 'Doors, handles and lighting',
 """<ul><li><b>المقابض:</b> هاند G ألوميتال، أو بار، أو نوب، وموضعها (فوق / وسط / تحت) ولونها.</li>
 <li><b>إضاءة LED:</b> قطاع تحت الوحدة العلوية، وداخل الوحدات الزجاج. بيتحسب معاه فرزة الحفر.</li>
 <li><b>سوكل ألوميتال</b> بدل الخشب.</li>
 <li><b>فتح الأبواب:</b> زراير «فتح الضلف» و«إخفاء الضلف» تحت المشهد عشان تشوف الداخل.</li></ul>""",
 """<ul><li><b>Handles:</b> aluminum G handle, bar or knob, with position (top / middle / bottom) and color.</li>
 <li><b>LED lighting:</b> a strip under wall units and inside glass units. The routing groove is included in the cut data.</li>
 <li><b>Aluminum plinth</b> instead of wood.</li>
 <li><b>Open doors:</b> the “Open doors” and “Hide doors” buttons under the scene let you see inside.</li></ul>""",
 [('03-doors', 'مرحلة الضلف', 'The Doors stage')])

sec('الخامات والألواح', 'Materials and boards',
 """<ul><li><b>سمك الألواح:</b> اختيار سريع (12 إلى 25 مم) أو أي سمك. سمك الضهر وسمك الضلف منفصلين.</li>
 <li><b>مقاس اللوح:</b> حسب البلد (مثلاً 2440×1220)، وسمك الشفرة وحافة التشطيب.</li>
 <li><b>اتجاه الشعيرة (Grain):</b> بدون / للضلف بس / للكل. القطع اللي ليها شعيرة مبتتلفش في التقطيع.</li>
 <li><b>سمك الشريط (Edge banding):</b> بيتحسب في المقاس النهائي للقطعة.</li>
 <li><b>اللون:</b> ألوان خشب وألوميتال جاهزة، وخامات رخامة: أبيض، جرانيت أسود، بيج، بني، أخضر، كوارتز.</li></ul>""",
 """<ul><li><b>Board thickness:</b> quick choices (12 to 25 mm) or any value. Back and door thickness are separate.</li>
 <li><b>Sheet size:</b> by country (for example 2440×1220), saw kerf and trim.</li>
 <li><b>Grain direction:</b> none / fronts only / all. Parts with grain are not rotated during cutting.</li>
 <li><b>Edge banding thickness:</b> included in the final part size.</li>
 <li><b>Color:</b> ready wood and aluminum colors, and countertop materials: white marble, black granite, beige, brown, green, quartz.</li></ul>""",
 [('04-materials', 'مرحلة الخامات', 'The Materials stage')])

sec('التقطيع (قائمة القطع وخريطة الألواح)', 'Cutting (cut list and sheet map)',
 """<p>مرحلة «التقطيع» بتطلّع كل حاجة للورشة:</p>
 <ul><li><b>جدول مبسّط:</b> الخامة والسمك وعدد الألواح الكامل وعدد القطع.</li>
 <li><b>قائمة القطع:</b> الاسم، الطول × العرض، العدد، حواف الشريط، اتجاه الشعيرة، والوحدة اللي القطعة بتاعتها.</li>
 <li><b>خريطة الألواح:</b> رسم لكل لوح بتوزيع القطع، ونسبة الهالك.</li>
 <li><b>خرائط الحفر:</b> مكان المفصلات والكاسات وفرزة LED والأدراج على كل قطعة.</li></ul>
 <p class="tip"><b>نصيحة:</b> لو القطعة أطول من اللوح، البرنامج بينبّهك إن الجنب لازم يتقسم لقطعتين.</p>""",
 """<p>The “Cutting” stage produces everything for the workshop:</p>
 <ul><li><b>Simplified table:</b> material, thickness, number of full sheets and parts.</li>
 <li><b>Cut list:</b> name, length × width, quantity, banded edges, grain direction, and the unit the part belongs to.</li>
 <li><b>Sheet map:</b> a drawing of every sheet with the part layout and the waste percentage.</li>
 <li><b>Drilling maps:</b> hinge cups, LED grooves and drawer holes on each part.</li></ul>
 <p class="tip"><b>Tip:</b> if a part is longer than the sheet the program warns you that the side must be split into two parts.</p>""",
 [('05-cut', 'مرحلة التقطيع', 'The Cutting stage')])

sec('التسعير والمشتريات', 'Pricing and purchases',
 """<p>الأسعار المبدئية تقريبية، عدّلها بأسعار الموردين والحسابات بتتحدث فوراً: ألواح، شريط حواف، مفصلات، سحّابات، مقابض، وقطاعات الألوميتال. وفي تقرير مشتريات جاهز.</p>""",
 """<p>The starting prices are approximate. Edit them with your supplier prices and totals update instantly: boards, edge banding, hinges, slides, handles and aluminum profiles. A purchases report is also included.</p>""",
 [('06-price', 'مرحلة التسعير', 'The Pricing stage')])

sec('أمر التشغيل والتصدير', 'Work order and export',
 """<ul><li><b>أمر التشغيل:</b> صفحة جاهزة للطباعة أو PDF فيها بيانات العميل، الرسومات، قائمة القطع، والحفر. وفي آخر كل صفحة سطر «App designed by Mohamed Bahgat».</li>
 <li><b>تقارير وتصدير:</b> CSV للقطع، DXF لخرائط الألواح، ملصقات بالباركود (Code128)، وموديل 3D لـ SketchUp بصيغة DAE.</li>
 <li><b>حفظ وفتح:</b> ملف المشروع تقدر تبعته أو ترجعله في أي وقت.</li></ul>""",
 """<ul><li><b>Work order:</b> a print-ready or PDF page with client data, drawings, the cut list and the drilling data. Every page ends with “App designed by Mohamed Bahgat”.</li>
 <li><b>Reports and export:</b> CSV for parts, DXF for sheet maps, barcode labels (Code128), and a 3D model for SketchUp as DAE.</li>
 <li><b>Save and open:</b> the project file can be sent or restored at any time.</li></ul>""",
 [('10-order', 'أمر التشغيل', 'The work order'), ('11-outputs', 'التقارير والتصدير', 'Reports and export')])

sec('عرض العميل', 'Client view',
 """<ul><li>صورة بجودة عالية: HD أو 4K أو مربع 1080 للإنستجرام، بخلفية فاتحة أو بيضاء أو داكنة، وعنوان على الصورة.</li>
 <li><b>نوع الريندر:</b> كتالوج (سريع ونظيف) أو واقعي (ظلال أنعم وحواف أنضف) بإضاءة HDRI، وتتحكم في الإكسبوجر وشدة الإضاءة وحرارة اللون.</li>
 <li>فيديو 360° لمدة 8 ثواني.</li></ul>""",
 """<ul><li>A high-quality image: HD, 4K or a 1080 square for Instagram, with a light, white or dark background, and a caption.</li>
 <li><b>Render type:</b> catalog (fast and clean) or realistic (softer shadows and cleaner edges) with HDRI lighting; you control exposure, light intensity and color temperature.</li>
 <li>A 360° video of 8 seconds.</li></ul>""",
 [('12-client', 'نافذة عرض العميل', 'The client view window')])

sec('الدريسينج', 'Dressing room',
 """<p>اختار «دريسينج» من فوق. حدد العرض والارتفاع والعمق، وقسّم الدولاب لأقسام: شماعة، شماعتين، رفوف وأدراج، أحذية، مراية، سيخ بنطلون، وتسريحة بمراية وإضاءة. وتقدر تختار أبواب سحاب أو مفصلات، وحشوة مراية، وجناح جانبي.</p>""",
 """<p>Choose “Dressing” at the top. Set width, height and depth, then split the wardrobe into sections: hanging, double hanging, shelves and drawers, shoes, mirror, trouser rail, and a vanity with mirror and light. Choose sliding or hinged doors, a mirror infill, and a side wing.</p>""",
 [('30-dressing', 'الدريسينج', 'The dressing room'), ('32-dressing-cut', 'تقطيع الدريسينج', 'Dressing cut list')])

sec('اللغة والأجهزة', 'Language and devices',
 """<ul><li><b>English / عربي:</b> زرار اللغة فوق بيبدّل الواجهة كلها.</li>
 <li><b>فاتح / داكن:</b> زرار الوضع جنبه.</li>
 <li><b>الكمبيوتر:</b> ملف Kitchu-Setup.exe لويندوز.</li>
 <li><b>الأندرويد:</b> ملف Kitchu.apk. فعّل «التثبيت من مصادر غير معروفة» وبعدين ثبّته.</li>
 <li><b>الآيفون:</b> افتح رابط النسخة الويب في Safari، واضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية». بيشتغل كتطبيق وبدون إنترنت بعد أول فتح.</li></ul>""",
 """<ul><li><b>English / عربي:</b> the language button at the top switches the whole interface.</li>
 <li><b>Light / Dark:</b> the mode button next to it.</li>
 <li><b>Computer:</b> the Kitchu-Setup.exe installer for Windows.</li>
 <li><b>Android:</b> the Kitchu.apk file. Allow “install from unknown sources”, then install it.</li>
 <li><b>iPhone:</b> open the web version link in Safari, tap Share then “Add to Home Screen”. It runs like an app and works offline after the first open.</li></ul>""",
 [('20-dark', 'الوضع الداكن', 'Dark mode')])

sec('أسئلة سريعة', 'Quick answers',
 """<ul><li><b>الحوض مش عند المياه؟</b> اتأكد إن علامة 💧 على الحائط الصح، واختار حائط المطبخ من الخطوة 3.</li>
 <li><b>حاجة ما اتسعتش؟</b> الرسالة بتقولك إيه هي. جرّب تلغي جهاز أو تستخدم بوتاجاز 4 عيون.</li>
 <li><b>القطع بتتلف في التقطيع؟</b> فعّل اتجاه الشعيرة من الخامات.</li>
 <li><b>ملفاتك فين؟</b> البرنامج بيحفظ تلقائياً على الجهاز، ومعاه زرار «حفظ» لنسخة ملف.</li></ul>""",
 """<ul><li><b>Sink not at the water?</b> Check that the 💧 marker is on the correct wall, and pick the kitchen wall in step 3.</li>
 <li><b>Something did not fit?</b> The message tells you what. Try removing an appliance or using a 4 burner cooker.</li>
 <li><b>Parts get rotated in cutting?</b> Turn on grain direction in Materials.</li>
 <li><b>Where are my files?</b> The program saves automatically on the device, and “Save” exports a file copy.</li></ul>""",
 [])

def build(lg):
    c = L[lg]; ix = 0 if lg == 'ar' else 1
    pre = lg + '-'
    toc = ''.join(f'<li>{s[ix]}</li>' for s in S)
    pages = ''
    for i, s in enumerate(S, 1):
        body = s[2 + ix]
        figs = ''.join(img(pre + im[0], im[1 + ix]) for im in s[4])
        pages += f'<section class="pg"><h2><span class="n">{i}</span>{s[ix]}</h2>{body}{figs}<div class="foot">Kitchu · {c["by"]} · {PHONE}</div></section>'
    css = f"""
    @page {{ size: A4; margin: 14mm 14mm 16mm; }}
    * {{ box-sizing: border-box; }}
    body {{ font-family: {c['font']}; color: #2b2723; font-size: 12.5pt; line-height: 1.75; margin: 0; }}
    .cover {{ height: 262mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; page-break-after: always; background: linear-gradient(160deg,#fbf6ee,#efe3cf); border-radius: 14px; }}
    .cover img.l {{ width: 120px; margin-bottom: 14px; }}
    .cover h1 {{ font-size: 36pt; margin: 6px 0; color: #5a3a14; }}
    .cover .sub {{ font-size: 15pt; color: #6b5b46; }}
    .cover .ow {{ margin-top: 40px; display: flex; align-items: center; gap: 12px; font-size: 13pt; }}
    .cover .ow img {{ width: 54px; height: 54px; border-radius: 50%; border: 2px solid #ed1c24; background: #fff; }}
    .toc {{ page-break-after: always; }} .toc h2 {{ color: #5a3a14; }} .toc ol {{ font-size: 14pt; line-height: 2.1; }}
    .pg {{ page-break-before: always; position: relative; min-height: 255mm; }}
    h2 {{ color: #5a3a14; border-bottom: 2px solid #d8c4a3; padding-bottom: 6px; font-size: 20pt; }}
    h2 .n {{ display: inline-block; background: #8a5a1f; color: #fff; width: 34px; height: 34px; line-height: 34px; text-align: center; border-radius: 50%; margin-inline-end: 10px; font-size: 14pt; }}
    figure {{ margin: 12px 0; text-align: center; page-break-inside: avoid; }}
    figure img {{ width: 100%; border: 1px solid #d9d2c6; border-radius: 8px; }}
    figcaption {{ font-size: 10.5pt; color: #7a6b57; margin-top: 4px; }}
    p.note, p.tip, p.new {{ background: #fbf3e4; border-inline-start: 4px solid #c9892f; padding: 8px 12px; border-radius: 6px; }}
    p.new {{ background: #e9f5ea; border-color: #4f9b57; }}
    ul, ol {{ padding-inline-start: 24px; }} li {{ margin-bottom: 4px; }}
    .foot {{ position: absolute; bottom: -6mm; left: 0; right: 0; text-align: center; font-size: 9pt; color: #9a8c78; }}
    """
    cover = f'<div class="cover"><img class="l" src="{logo("logo.png")}"><h1>Kitchu</h1><div class="sub">{c["title"]}</div><div class="sub" style="font-size:12.5pt">{c["sub"]}</div><div class="sub" style="margin-top:8px">{c["ver"]}</div><div class="ow"><img src="{logo("owner-logo.png")}"><div style="text-align:start"><div>{c["by"]}</div><div>{c["contact"]}</div></div></div></div>'
    doc = f'<!doctype html><html lang="{c["lang"]}" dir="{c["dir"]}"><head><meta charset="utf-8"><title>{c["title"]}</title><style>{css}</style></head><body>{cover}<section class="toc"><h2>{c["toc"]}</h2><ol>{toc}</ol></section>{pages}</body></html>'
    open(os.path.join(OUT, f'guide-{lg}.html'), 'w', encoding='utf-8').write(doc)
    print('built', lg, len(doc) // 1024, 'KB')

build('ar'); build('en')
