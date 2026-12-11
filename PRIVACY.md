# MARCH simulator: privacy notice for class results

*Version c1 · December 2026 · العربية أدناه*

This notice covers the **class server**, which collects results only when a trainee joins a class. The simulator itself works without an account and keeps its data on the phone.

**Who is responsible.** The organisation running the course is responsible for the class results, through its course administrator. That administrator holds the admin key and adds the instructors.

**What is collected, and only after the trainee agrees on the join screen:**
- the trainee's name as typed, or a trainee number if the class uses numbers;
- for each scored run or assessment: the case, tier, total score, MARCH phase scores, error codes, cause of death if the casualty died, time to tourniquet and to TXA, language, input mode, variation seed and whether it was an assessment;
- a random device code and a one-way hash of a deletion secret kept on the phone;
- the consent version and the time of consent.

No audio, location, contacts or device identifiers are collected.

**Why.** To let instructors follow progress, find trainees who need help, and record assessments. The data are not used for anything else, and are not sold or shared outside the course.

**Who can see it.** The class's instructor, and the course administrator. Each instructor sees only their own classes.

**How long it is kept.** Results are kept until the deletion date the instructor set for the class (3, 6 or 12 months), and are then deleted automatically. Results sent with the old shared class code are deleted after 12 months, and audit entries after 24 months. The server keeps a daily backup for 7 days, so deleted results can remain in a backup for up to 7 days before they are gone everywhere.

**Trainees' choices:**
- Joining is voluntary and does not change training on the phone.
- **Delete my results** (Settings → Tools → Join a class) deletes everything that phone sent to the class at once.
- **Leave class** stops sending.
- Trainees can also ask their instructor to delete their results.

**Security:**
- Data are stored in Netlify Blobs and sent only over HTTPS.
- Instructor keys are stored only as hashes, and the administrator can revoke a key.
- Only the app's address may call the server, and requests are rate-limited.
- Every view, deletion, code change and key change is written to an audit log.

**Law.** The design follows the principles of the UAE Personal Data Protection Law (Federal Decree-Law No. 45 of 2021): minimum data, a stated purpose, consent, limited retention, deletion on request and security. The host organisation's data protection officer should confirm which rules and policies apply to its courses (military and government bodies may have their own) and where the data must be hosted.

---

# محاكي MARCH: إشعار الخصوصية لنتائج الصف

*الإصدار c1 · ديسمبر 2026*

يغطي هذا الإشعار **خادم الصف**، الذي لا يجمع النتائج إلا إذا انضم المتدرب إلى صف. يعمل المحاكي نفسه دون حساب، وتبقى بياناته على الهاتف.

**الجهة المسؤولة.** الجهة المنظِّمة للدورة مسؤولة عن نتائج الصف عبر مسؤول الدورة، الذي يحتفظ بمفتاح الإدارة ويضيف المدربين.

**ما يُجمع، وذلك فقط بعد موافقة المتدرب في شاشة الانضمام:**
- اسم المتدرب كما يكتبه، أو رقمه التدريبي إن كان الصف يستخدم الأرقام؛
- لكل تمرين أو تقييم مُصحَّح: الحالة، والمستوى، والدرجة الكلية، ودرجات مراحل MARCH، ورموز الأخطاء، وسبب الوفاة إن توفي المصاب، وزمن وضع العاصبة وإعطاء TXA، واللغة، وطريقة الإدخال، وبذرة التنويع، وما إذا كان تقييماً؛
- رمز عشوائي للجهاز، وبصمة أحادية الاتجاه لرمز حذف سري يُحفظ على الهاتف؛
- إصدار الموافقة ووقتها.

لا تُجمع تسجيلات صوتية ولا الموقع ولا جهات الاتصال ولا معرّفات الجهاز.

**الغرض.** تمكين المدربين من متابعة التقدم، ومعرفة من يحتاج إلى مساعدة، وتوثيق التقييمات. لا تُستخدم البيانات لأي غرض آخر، ولا تُباع ولا تُشارك خارج الدورة.

**من يطّلع عليها.** مدرب الصف ومسؤول الدورة، ويرى كل مدرب صفوفه فقط.

**مدة الاحتفاظ.** تُحفظ النتائج حتى تاريخ الحذف الذي حدده المدرب للصف (3 أو 6 أو 12 شهراً)، ثم تُحذف تلقائياً. أما النتائج المرسلة برمز الصف المشترك القديم فتُحذف بعد 12 شهراً، وسجلات التدقيق بعد 24 شهراً. يحتفظ الخادم بنسخة احتياطية يومية لمدة 7 أيام، لذا قد تبقى النتائج المحذوفة في نسخة احتياطية حتى 7 أيام قبل أن تُحذف نهائياً.

**خيارات المتدرب:**
- الانضمام اختياري ولا يغيّر التدريب على الهاتف.
- **احذف نتائجي** (الإعدادات ← الأدوات ← الانضمام إلى صف) يحذف فوراً كل ما أرسله الهاتف إلى الصف.
- **غادر الصف** يوقف الإرسال.
- يمكن للمتدرب أيضاً أن يطلب من مدربه حذف نتائجه.

**الأمان:**
- تُخزَّن البيانات في Netlify Blobs، ولا تُرسل إلا عبر HTTPS.
- لا تُحفظ مفاتيح المدربين إلا كبصمات، ويستطيع المسؤول إلغاء أي مفتاح.
- لا يقبل الخادم الطلبات إلا من عنوان التطبيق، ويحدّ من عددها.
- تُسجَّل كل مشاهدة وحذف وتغيير رمز أو مفتاح في سجل التدقيق.

**القانون.** يتبع التصميم مبادئ قانون حماية البيانات الشخصية في دولة الإمارات (المرسوم بقانون اتحادي رقم 45 لسنة 2021): الحد الأدنى من البيانات، وغرض محدد، والموافقة، ومدة احتفاظ محدودة، والحذف عند الطلب، والأمان. ينبغي أن يؤكد مسؤول حماية البيانات في الجهة المضيفة القواعد والسياسات التي تنطبق على دوراتها (قد تكون للجهات العسكرية والحكومية قواعدها الخاصة)، ومكان استضافة البيانات المطلوب.
