# Mini App translations to review

The Uzbek text comes from the design (`design/telegram-webapp.pen`) or was
written for it; **the Russian and English were written by Claude** and need a
native speaker's check. When a line is checked, fix it in
`src/miniapp/i18n/locales/{ru,en}.json` and tick it here.

This table mirrors the locale files (`uz.json` keys, in file order).
Placeholders such as `{{count}}` must stay as they are.

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `app.name` | MiniPolya | MiniPolya | MiniPolya |
| `app.tagline` | Toshkentda futbol maydonini band qiling | Бронируйте футбольные поля в Ташкенте | Book a football pitch in Tashkent |
| `home.greeting` | Salom, {{name}} | Привет, {{name}} | Hi, {{name}} |
| `home.challengesTitle` | Raqib qidirayotgan jamoalar | Команды ищут соперника | Teams looking for an opponent |
| `home.challengesAll` | Hammasi | Все | See all |
| `home.captainAccepts` | Sardoringiz qabul qila oladi | Принять может ваш капитан | Your captain can accept |
| `common.retry` | Qayta urinish | Повторить | Try again |
| `common.loading` | Yuklanmoqda | Загрузка | Loading |
| `common.soon` | Tez orada | Скоро | Coming soon |
| `common.back` | Orqaga | Назад | Back |
| `common.clear` | Tozalash | Очистить | Clear |
| `states.errorTitle` | Xatolik yuz berdi | Произошла ошибка | Something went wrong |
| `states.errorNetwork` | Maʼlumotlarni yuklab boʻlmadi. Internet aloqasini tekshirib, qayta urinib koʻring. | Не удалось загрузить данные. Проверьте подключение к интернету и попробуйте ещё раз. | Couldn't load the data. Check your internet connection and try again. |
| `states.errorServer` | Server javob bermadi. Birozdan soʻng qayta urinib koʻring. | Сервер не ответил. Попробуйте ещё раз чуть позже. | The server didn't respond. Please try again in a moment. |
| `money.unit` | soʻm | сум | UZS |
| `format.longDate` | {{day}}-{{month}}, {{year}} | {{day}} {{month}} {{year}} | {{day}} {{month}} {{year}} |
| `format.dayTitle` | {{weekday}}, {{day}}-{{month}} | {{weekday}}, {{day}} {{month}} | {{weekday}}, {{day}} {{month}} |
| `months.jan` | yanvar | января | January |
| `months.feb` | fevral | февраля | February |
| `months.mar` | mart | марта | March |
| `months.apr` | aprel | апреля | April |
| `months.may` | may | мая | May |
| `months.jun` | iyun | июня | June |
| `months.jul` | iyul | июля | July |
| `months.aug` | avgust | августа | August |
| `months.sep` | sentabr | сентября | September |
| `months.oct` | oktabr | октября | October |
| `months.nov` | noyabr | ноября | November |
| `months.dec` | dekabr | декабря | December |
| `auth.errorSession` | Sessiya tugadi. «Qayta urinish»ni bosing yoki ilovani qayta oching. | Сессия завершилась. Нажмите «Повторить» или откройте приложение заново. | Your session has ended. Tap “Try again” or reopen the app. |
| `auth.noTelegramTitle` | Telegram orqali oching | Откройте через Telegram | Open it in Telegram |
| `auth.noTelegramText` | MiniPolya Telegram ichida ishlaydi. Botni oching va ilovani ishga tushiring. | MiniPolya работает внутри Telegram. Откройте бота и запустите приложение. | MiniPolya runs inside Telegram. Open the bot and launch the app. |
| `auth.noTelegramDev` | Dasturlash rejimi: ilova hozircha faqat Telegram ichida kiradi. Uni tunnel orqali Telegram ichida oching. | Режим разработки: приложение пока входит только внутри Telegram. Откройте его в Telegram через туннель. | Development mode: the app can only sign in inside Telegram for now. Open it in Telegram through a tunnel. |
| `blocked.title` | Hisobingiz bloklangan | Ваш аккаунт заблокирован | Your account is blocked |
| `blocked.reason` | Sabab: {{reason}} | Причина: {{reason}} | Reason: {{reason}} |
| `blocked.date` | Qaror sanasi: {{date}} | Дата решения: {{date}} | Decision date: {{date}} |
| `blocked.questions` | Savollar boʻlsa, bizga yozing | Если есть вопросы, напишите нам | If you have questions, write to us |
| `blocked.support` | Qoʻllab-quvvatlash bilan bogʻlanish | Связаться с поддержкой | Contact support |
| `tabs.label` | Asosiy menyu | Главное меню | Main menu |
| `tabs.stadiums` | Maydonlar | Поля | Pitches |
| `tabs.team` | Jamoam | Команда | My team |
| `tabs.games` | Oʻyinlarim | Мои игры | My games |
| `tabs.profile` | Profil | Профиль | Profile |
| `soon.text` | Bu boʻlim tez orada ishga tushadi. | Этот раздел скоро заработает. | This section is coming soon. |
| `errors.network` | Internet aloqasi yoʻq. Tekshirib, qayta urinib koʻring. | Нет подключения к интернету. Проверьте его и попробуйте ещё раз. | No internet connection. Check it and try again. |
| `errors.server` | Serverda xatolik. Birozdan soʻng qayta urinib koʻring. | Ошибка на сервере. Попробуйте ещё раз чуть позже. | Server error. Please try again in a moment. |
| `errors.session` | Sessiya tugadi. Ilovani qayta oching. | Сессия завершилась. Откройте приложение заново. | Your session has ended. Reopen the app. |
| `errors.blocked` | Hisobingiz bloklangan. | Ваш аккаунт заблокирован. | Your account is blocked. |
| `errors.forbidden` | Bu amalga ruxsatingiz yoʻq. | У вас нет прав на это действие. | You are not allowed to do this. |
| `errors.notFound` | Maʼlumot topilmadi. | Данные не найдены. | Not found. |
| `errors.invalid` | Maʼlumotlar notoʻgʻri. Tekshirib, qayta urinib koʻring. | Данные неверны. Проверьте их и попробуйте ещё раз. | Some details are not valid. Check them and try again. |
| `errors.conflict` | Maʼlumotlar oʻzgargan. Sahifani yangilab, qayta urinib koʻring. | Данные изменились. Обновите страницу и попробуйте ещё раз. | The data has changed. Refresh and try again. |
| `errors.phoneTaken` | Bu raqam boshqa hisobga bogʻlangan. Boshqa raqam kiriting. | Этот номер уже привязан к другому аккаунту. Введите другой номер. | This number is already linked to another account. Enter a different number. |
| `errors.tooMany` | Juda koʻp urinish. Birozdan soʻng qayta urinib koʻring. | Слишком много попыток. Попробуйте чуть позже. | Too many attempts. Please try again later. |
| `errors.unknown` | Nimadir xato ketdi. Qayta urinib koʻring. | Что-то пошло не так. Попробуйте ещё раз. | Something went wrong. Please try again. |
| `errors.alreadyReviewed` | Siz bu maydonni allaqachon baholagansiz. | Вы уже оценили это поле. | You have already rated this pitch. |
| `errors.reviewNotPlayed` | Faqat oʻynagan maydoningizni baholashingiz mumkin. | Оценить можно только поле, где вы играли. | You can only rate a pitch you have played at. |
| `errors.cardDeclined` | Karta rad etildi. Boshqa karta tanlang yoki kartani tekshiring. | Карта отклонена. Выберите другую карту или проверьте эту. | The card was declined. Choose another card or check this one. |
| `errors.insufficientFunds` | Kartada mablagʻ yetarli emas. Boshqa karta tanlang yoki kartani toʻldiring. | На карте недостаточно средств. Выберите другую карту или пополните эту. | Not enough money on the card. Choose another card or top this one up. |
| `errors.providerUnavailable` | Toʻlov tizimi vaqtincha ishlamayapti. Birozdan soʻng urinib koʻring. | Платёжная система временно не работает. Попробуйте чуть позже. | The payment system is temporarily unavailable. Please try again shortly. |
| `errors.cardNotSupported` | Faqat Uzcard va Humo kartalari qabul qilinadi. | Принимаются только карты Uzcard и Humo. | Only Uzcard and Humo cards are accepted. |
| `errors.cardExpiryInvalid` | Karta raqami yoki amal qilish muddati notoʻgʻri. Tekshirib, qayta kiriting. | Неверный номер карты или срок действия. Проверьте и введите ещё раз. | The card number or expiry date is wrong. Check them and try again. |
| `errors.cardExpired` | Kartaning amal qilish muddati tugagan. Boshqa kartadan foydalaning. | Срок действия карты истёк. Используйте другую карту. | This card has expired. Use another card. |
| `errors.smsCodeWrong` | SMS kod notoʻgʻri. Qaytadan kiriting. | Неверный SMS-код. Введите ещё раз. | Wrong SMS code. Enter it again. |
| `errors.smsCodeExpired` | SMS kodning muddati tugadi. Kodni qayta yuboring. | Срок действия SMS-кода истёк. Отправьте код ещё раз. | The SMS code has expired. Send a new code. |
| `errors.smsResendTooEarly` | Yangi kodni biroz kutib soʻrang. | Подождите немного, прежде чем запрашивать новый код. | Please wait a little before asking for a new code. |
| `errors.smsResendUnavailable` | Kodni qayta yuborib boʻlmadi. Karta maʼlumotlarini qaytadan kiriting. | Не удалось отправить код ещё раз. Введите данные карты заново. | The code couldn't be sent again. Enter the card details once more. |
| `errors.bindingNotFound` | Karta qoʻshish jarayoni tugagan. Qaytadan boshlang. | Процесс добавления карты завершён. Начните заново. | This card setup has ended. Please start again. |
| `errors.cardBindingFailed` | Kartani qoʻshib boʻlmadi. Boshqa karta bilan urinib koʻring. | Не удалось добавить карту. Попробуйте другую карту. | The card couldn't be added. Try another card. |
| `errors.tooLate` | Oʻyin boshlanishiga 3 soatdan kam qoldi — endi qoʻshilib boʻlmaydi. | До игры меньше 3 часов — присоединиться уже нельзя. | The game starts in less than 3 hours — it can no longer be joined. |
| `errors.paymentConfirming` | Toʻlov hali tasdiqlanmoqda — qayta toʻlamang, natija tez orada koʻrinadi. | Оплата ещё подтверждается — не платите повторно, результат скоро появится. | The payment is still being confirmed — do not pay again; the result shows soon. |
| `errors.paymentUnclear` | Toʻlov tasdiqlanmadi. Pul yechilgan boʻlsa, toʻliq qaytariladi — Oʻyinlarim boʻlimida tekshiring. | Оплата не подтвердилась. Если деньги списались, они вернутся полностью — проверьте «Мои игры». | The payment was not confirmed. If money was taken, it comes back in full — check My games. |
| `errors.paymentPending` | Toʻlov tasdiqlanmoqda. Natija bildirishnoma orqali keladi. | Платёж подтверждается. Результат придёт в уведомлении. | Your payment is being confirmed. You'll get the result in a notification. |
| `errors.hasOpponent` | Bu oʻyinga raqib allaqachon topilgan. | У этой игры уже есть соперник. | This game already has an opponent. |
| `errors.onlyLeaderJoins` | Raqib chaqiruvini faqat jamoa sardori qabul qila oladi — u jamoa nomidan toʻlaydi. | Принять вызов может только капитан команды — он платит за команду. | Only the team captain can accept a challenge — they pay for the team. |
| `errors.notYourStadium` | Bu bron sizning maydoningizga tegishli emas. | Эта бронь не относится к вашему полю. | This booking is not at your pitch. |
| `errors.nothingToMark` | Bu bronda belgilanadigan qoldiq yoʻq — u bekor qilingan, muddati oʻtgan yoki toʻliq toʻlangan. | У этой брони нет остатка для отметки — она отменена, истекла или полностью оплачена. | This booking has no remainder to mark — it was cancelled, expired or paid in full. |
| `errors.markAdminOnly` | Bu belgini endi faqat administrator oʻzgartira oladi. | Теперь эту отметку может изменить только администратор. | Only an admin can change this mark now. |
| `errors.noMark` | Bu bronda belgi yoʻq — u allaqachon bekor qilingan. | У этой брони нет отметки — её уже отменили. | This booking has no mark — it was already undone. |
| `errors.cardPaymentInFlight` | Bu bron uchun karta toʻlovi hali tasdiqlanmoqda. Birozdan soʻng qayta urinib koʻring. | Оплата этой брони картой ещё подтверждается. Попробуйте чуть позже. | A card payment for this booking is still being confirmed. Try again in a moment. |
| `errors.gameCancelled` | Bu oʻyin bekor qilingan. | Эта игра отменена. | This game is cancelled. |
| `errors.gameNotConfirmed` | Oʻyin hali tasdiqlanmagan — raqib topilgach belgilash mumkin. | Игра ещё не подтверждена — отметить можно, когда найдётся соперник. | The game is not confirmed yet — you can mark it once an opponent joins. |
| `errors.teamPaymentInFlight` | Bu jamoa uchun karta toʻlovi hali tasdiqlanmoqda. Birozdan soʻng qayta urinib koʻring. | Оплата картой для этой команды ещё подтверждается. Попробуйте чуть позже. | A card payment for this team is still being confirmed. Try again in a moment. |
| `errors.teamNoMark` | Bu jamoada belgi yoʻq — u allaqachon bekor qilingan. | У этой команды нет отметки — её уже отменили. | This team has no mark — it was already undone. |
| `errors.alreadyPaid` | Bu toʻlov allaqachon qayd etilgan. | Эта оплата уже записана. | This payment is already recorded. |
| `errors.imageType` | Faqat JPG, PNG yoki WebP rasm yuklash mumkin. | Можно загрузить только JPG, PNG или WebP. | Only JPG, PNG or WebP images can be uploaded. |
| `errors.tooManyPhotos` | Maydonda koʻpi bilan 10 ta rasm boʻlishi mumkin. | У поля может быть не больше 10 фото. | A pitch can have at most 10 photos. |
| `errors.fileTooLarge` | Rasm juda katta — 5 MB gacha boʻlishi kerak. | Фото слишком большое — до 5 МБ. | The photo is too large — up to 5 MB. |
| `errors.imageTooLarge` | Rasm oʻlchami juda katta. Kichikroq rasm tanlang. | Слишком большое разрешение фото. Выберите фото поменьше. | The image is too big. Choose a smaller one. |
| `errors.phoneFormat` | Raqamni toʻliq kiriting, masalan: +998 90 123 45 67 | Введите номер полностью, например: +998 90 123 45 67 | Enter the full number, for example: +998 90 123 45 67 |
| `errors.outsideUzbekistan` | Joy Oʻzbekiston hududida boʻlishi kerak. | Место должно быть в Узбекистане. | The location must be in Uzbekistan. |
| `errors.priceRange` | Narx 10 000 dan 5 000 000 soʻmgacha boʻlishi kerak. | Цена должна быть от 10 000 до 5 000 000 сум. | The price must be between 10 000 and 5 000 000 UZS. |
| `errors.hoursOrder` | Yopilish vaqti ochilishdan keyin boʻlishi kerak. Yarim tundan keyin yopilish qoʻllab-quvvatlanmaydi. | Закрытие должно быть позже открытия. Работа после полуночи не поддерживается. | Closing must be after opening. Closing after midnight is not supported. |
| `errors.onTheHour` | Vaqt butun soatda boʻlishi kerak (masalan, 08:00). | Время должно быть целым часом (например, 08:00). | Times must be on the hour (for example, 08:00). |
| `errors.nameLength` | Maydon nomi 3 dan 150 belgigacha boʻlishi kerak. | Название должно быть от 3 до 150 символов. | The name must be 3 to 150 characters. |
| `errors.addressLength` | Manzil 5 dan 300 belgigacha boʻlishi kerak. | Адрес должен быть от 5 до 300 символов. | The address must be 5 to 300 characters. |
| `errors.districtRequired` | Tumanni tanlang. | Выберите район. | Choose a district. |
| `errors.descriptionLength` | Qoʻshimcha maʼlumot koʻpi bilan 500 belgi boʻlishi mumkin. | Дополнительная информация — не более 500 символов. | More details can be at most 500 characters. |
| `errors.landmarkLength` | Moʻljal koʻpi bilan 150 belgi boʻlishi mumkin. | Ориентир — не более 150 символов. | The landmark can be at most 150 characters. |
| `errors.locationRequired` | Maydon joyini xaritada belgilang. | Отметьте поле на карте. | Mark the pitch on the map. |
| `languages.uz` | Oʻzbekcha | Oʻzbekcha | Oʻzbekcha |
| `languages.ru` | Русский | Русский | Русский |
| `languages.en` | English | English | English |
| `profile.personal` | Shaxsiy maʼlumotlar | Личные данные | Personal details |
| `profile.cards` | Kartalarim | Мои карты | My cards |
| `profile.favorites` | Sevimlilar | Избранное | Favourites |
| `profile.language` | Til | Язык | Language |
| `profile.languageTitle` | Tilni tanlang | Выберите язык | Choose a language |
| `profile.theme` | Mavzu | Тема | Theme |
| `profile.themeTitle` | Mavzuni tanlang | Выберите тему | Choose a theme |
| `profile.themeLight` | Yorugʻ | Светлая | Light |
| `profile.themeDark` | Qorongʻi | Тёмная | Dark |
| `profile.themeSystem` | Tizim | Системная | System |
| `profile.noPhone` | Telefon raqam kiritilmagan | Номер телефона не указан | No phone number yet |
| `profile.ownerMode` | Ega rejimi | Режим владельца | Owner mode |
| `profile.firstName` | Ism | Имя | First name |
| `profile.lastName` | Familiya | Фамилия | Last name |
| `profile.phone` | Telefon raqam | Номер телефона | Phone number |
| `profile.phoneHint` | Format: +998 XX XXX XX XX | Формат: +998 XX XXX XX XX | Format: +998 XX XXX XX XX |
| `profile.firstNameRequired` | Ismni kiriting | Введите имя | Enter your first name |
| `profile.lastNameRequired` | Familiyani kiriting | Введите фамилию | Enter your last name |
| `profile.phoneRequired` | Telefon raqamni kiriting | Введите номер телефона | Enter your phone number |
| `profile.phoneInvalid` | Raqam +998 XX XXX XX XX formatida boʻlishi kerak | Номер должен быть в формате +998 XX XXX XX XX | The number must look like +998 XX XXX XX XX |
| `profile.notFromTelegram` | Ism, familiya va telefon Telegramʼdan avtomatik olinmaydi — faqat siz kiritgan maʼlumotlar saqlanadi. | Имя, фамилия и телефон не берутся из Telegram автоматически — сохраняется только то, что вы ввели. | Your name and phone are never taken from Telegram automatically — only what you enter is saved. |
| `profile.save` | Saqlash | Сохранить | Save |
| `profile.saved` | Saqlandi | Сохранено | Saved |
| `profile.setupTitle` | Profilingizni toʻldiring | Заполните профиль | Complete your profile |
| `profile.setupSubtitle` | Maydon egasi siz bilan bogʻlana olishi uchun | Чтобы владелец поля мог с вами связаться | So the pitch owner can contact you |
| `profile.continue` | Davom etish | Продолжить | Continue |
| `profile.sectionAccount` | Hisob | Аккаунт | Account |
| `profile.sectionApp` | Ilova | Приложение | App |
| `profile.phoneNotSet` | Kiritilmagan | Не указан | Not set |
| `profile.version` | MiniPolya v{{version}} · Telegram ilovasi | MiniPolya v{{version}} · приложение в Telegram | MiniPolya v{{version}} · Telegram app |
| `profile.versionOwner` | MiniPolya v{{version}} · Ega rejimi | MiniPolya v{{version}} · режим владельца | MiniPolya v{{version}} · Owner mode |
| `profile.ownerCard.noneTitle` | Maydoningiz bormi? | У вас есть поле? | Do you have a pitch? |
| `profile.ownerCard.noneText` | Uni MiniPolyaʼga qoʻshing va bronlarni onlayn qabul qiling | Добавьте его в MiniPolya и принимайте брони онлайн | Add it to MiniPolya and take bookings online |
| `profile.ownerCard.reviewText` | Koʻrib chiqilmoqda. Tez orada siz bilan bogʻlanamiz. | На проверке. Скоро мы с вами свяжемся. | Under review. We will contact you soon. |
| `profile.ownerCard.enter` | Ega rejimiga oʻtish | Перейти в режим владельца | Switch to owner mode |
| `stadiums.search` | Maydon yoki manzil | Поле или адрес | Pitch or address |
| `stadiums.filters` | Filtrlar | Фильтры | Filters |
| `stadiums.allFormats` | Hammasi | Все | All |
| `stadiums.format` | Format | Формат | Format |
| `stadiums.allTitle` | Barcha maydonlar | Все поля | All pitches |
| `stadiums.allCount` | Barcha maydonlar · {{count}} | Все поля · {{count}} | All pitches · {{count}} |
| `stadiums.foundCount` | Topilgan maydonlar · {{count}} | Найдено полей · {{count}} | Pitches found · {{count}} |
| `stadiums.bannerText` | Toʻlov xavfsiz · Bekor qilish shartlari aniq | Оплата безопасна · Условия отмены понятны | Secure payment · Clear cancellation terms |
| `stadiums.bannerClose` | Yopish | Закрыть | Close |
| `stadiums.perHour` | soʻm/soat | сум/час | UZS/hour |
| `stadiums.book` | Band qilish | Забронировать | Book |
| `stadiums.more` | Yana koʻrsatish | Показать ещё | Show more |
| `stadiums.emptyTitle` | Hozircha maydonlar yoʻq | Пока нет полей | No pitches yet |
| `stadiums.emptyText` | Maydonlar qoʻshilishi bilan shu yerda paydo boʻladi. | Поля появятся здесь, как только их добавят. | Pitches will appear here as soon as they are added. |
| `stadiums.notFoundTitle` | Hech narsa topilmadi | Ничего не найдено | Nothing found |
| `stadiums.notFoundQuery` | «{{q}}» boʻyicha maydon topilmadi. Boshqa nom yoki tumanni kiritib koʻring. | По запросу «{{q}}» полей не найдено. Попробуйте другое название или район. | No pitches found for “{{q}}”. Try another name or district. |
| `stadiums.notFoundFilters` | Tanlangan filtrlar boʻyicha maydon topilmadi. | По выбранным фильтрам полей не найдено. | No pitches match the selected filters. |
| `stadiums.clearSearch` | Qidiruvni tozalash | Сбросить поиск | Clear search |
| `stadiums.maxPrice` | Soatiga narx, gacha (soʻm) | Цена за час, до (сум) | Price per hour, up to (UZS) |
| `stadiums.district` | Tuman | Район | District |
| `stadiums.allDistricts` | Barcha tumanlar | Все районы | All districts |
| `stadiums.chooseDistrict` | Tumanni tanlang | Выберите район | Choose a district |
| `stadiums.apply` | Qoʻllash | Применить | Apply |
| `stadiums.resetFilters` | Filtrlarni tozalash | Сбросить фильтры | Reset filters |
| `stadium.title` | Maydon | Поле | Pitch |
| `stadium.favorite` | Sevimlilarga qoʻshish | Добавить в избранное | Add to favourites |
| `stadium.unfavorite` | Sevimlilardan olib tashlash | Убрать из избранного | Remove from favourites |
| `stadium.districtName` | {{district}} tumani | Район {{district}} | {{district}} district |
| `stadium.surface.natural` | Tabiiy gazon | Натуральный газон | Natural grass |
| `stadium.surface.artificial` | Sunʼiy gazon | Искусственный газон | Artificial turf |
| `stadium.surface.hybrid` | Gibrid gazon | Гибридный газон | Hybrid turf |
| `stadium.amenity.lighting` | Yoritish (kechki oʻyin) | Освещение (вечерние игры) | Lighting (evening games) |
| `stadium.amenity.lockerRoom` | Kiyinish xonasi | Раздевалка | Changing room |
| `stadium.amenity.showers` | Dush | Душ | Showers |
| `stadium.amenity.parking` | Avtoturargoh | Парковка | Parking |
| `stadium.amenity.tribune` | Tomoshabin oʻrindiqlari | Места для зрителей | Spectator seating |
| `stadium.amenity.equipmentRental` | Toʻp ijarasi | Аренда мяча | Ball rental |
| `stadium.amenity.wifi` | Wi-Fi | Wi-Fi | Wi-Fi |
| `stadium.amenity.cafe` | Kafe | Кафе | Café |
| `stadium.amenity.toilet` | Hojatxona | Туалет | Toilet |
| `stadium.amenity.covered` | Yopiq / usti yopiq | Крытое / под навесом | Indoor / covered |
| `stadium.amenity.bibs` | Maykalar (manishka) | Манишки | Bibs |
| `stadium.amenity.drinkingWater` | Ichimlik suvi | Питьевая вода | Drinking water |
| `stadium.amenities` | Qulayliklar | Удобства | Amenities |
| `stadium.address` | Manzil | Адрес | Address |
| `stadium.openMap` | Xaritada ochish | Открыть на карте | Open in maps |
| `stadium.mapLabel` | Maydon xaritada | Поле на карте | The pitch on a map |
| `stadium.mapAttribution` | © OpenStreetMap | © OpenStreetMap | © OpenStreetMap |
| `stadium.cancelRule` | Oʻyin boshlanishiga {{hours}} soat qolguncha bekor qilsangiz, toʻlangan pul toʻliq qaytariladi. | Если отменить не позднее чем за {{hours}} ч до начала игры, оплата вернётся полностью. | Cancel at least {{hours}} hours before the game starts and everything you paid is refunded in full. |
| `stadium.reviews` | Sharhlar | Отзывы | Reviews |
| `stadium.allReviews` | Barcha sharhlar | Все отзывы | All reviews |
| `stadium.noReviews` | Hali sharhlar yoʻq | Отзывов пока нет | No reviews yet |
| `stadium.reviewCount` | {{count}} ta sharh | Отзывов: {{count}} | Reviews: {{count}} |
| `stadium.ratingOf` | {{rating}} / 5 | {{rating}} из 5 | {{rating}} out of 5 |
| `stadium.anonymous` | Foydalanuvchi | Пользователь | User |
| `stadium.ownerReply` | Maydon egasi javobi | Ответ владельца | Owner’s reply |
| `stadium.photoAlt` | {{name}}, {{n}}-rasm | {{name}}, фото {{n}} | {{name}}, photo {{n}} |
| `stadium.notFoundTitle` | Maydon topilmadi | Поле не найдено | Pitch not found |
| `stadium.notFoundText` | Bu maydon endi mavjud emas yoki yopilgan. | Этого поля больше нет или оно закрыто. | This pitch no longer exists or has been closed. |
| `stadium.landmark` | Moʻljal | Ориентир | Landmark |
| `stadium.openYandex` | Yandex Mapsʼda ochish | Открыть в Яндекс Картах | Open in Yandex Maps |
| `stadium.openGoogle` | Google Mapsʼda ochish | Открыть в Google Картах | Open in Google Maps |
| `weekdays.short.mon` | Dush | Пн | Mon |
| `weekdays.short.tue` | Sesh | Вт | Tue |
| `weekdays.short.wed` | Chor | Ср | Wed |
| `weekdays.short.thu` | Pay | Чт | Thu |
| `weekdays.short.fri` | Jum | Пт | Fri |
| `weekdays.short.sat` | Shan | Сб | Sat |
| `weekdays.short.sun` | Yak | Вс | Sun |
| `weekdays.long.mon` | Dushanba | Понедельник | Monday |
| `weekdays.long.tue` | Seshanba | Вторник | Tuesday |
| `weekdays.long.wed` | Chorshanba | Среда | Wednesday |
| `weekdays.long.thu` | Payshanba | Четверг | Thursday |
| `weekdays.long.fri` | Juma | Пятница | Friday |
| `weekdays.long.sat` | Shanba | Суббота | Saturday |
| `weekdays.long.sun` | Yakshanba | Воскресенье | Sunday |
| `slots.date` | Sana | Дата | Date |
| `slots.time` | Vaqt | Время | Time |
| `slots.today` | Bugun | Сегодня | Today |
| `slots.tomorrow` | Ertaga | Завтра | Tomorrow |
| `slots.unavailable` | Boʻsh emas | Недоступно | Not available |
| `slots.booked` | Band | Занято | Booked |
| `slots.closed` | Yopiq | Закрыто | Closed |
| `slots.past` | Oʻtgan | Прошло | Past |
| `slots.waitingGame` | Raqib qidirilmoqda | Ищут соперника | Looking for an opponent |
| `slots.waitingHint` | «Raqib qidirilmoqda» vaqtni band qilsangiz, oʻsha oʻyin bekor qilinadi va jamoaga pul qaytariladi. | Если забронировать время «Ищут соперника», та игра отменится, а команде вернут деньги. | If you book a “Looking for an opponent” hour, that game is cancelled and the team gets its money back. |
| `slots.emptyTitle` | Bu kunda boʻsh vaqt yoʻq | В этот день нет свободного времени | No free hours on this day |
| `slots.emptyText` | Barcha soatlar band qilingan. Boshqa kunni tanlang. | Все часы заняты. Выберите другой день. | Every hour is taken. Choose another day. |
| `slots.seeDay` | {{day}}ni koʻrish | Смотреть: {{day}} | See {{day}} |
| `slots.choose` | Vaqtni tanlang | Выберите время | Choose a time |
| `slots.book` | Band qilish · {{time}} · {{price}} | Забронировать · {{time}} · {{price}} | Book · {{time}} · {{price}} |
| `checkout.title` | Bron qilish | Бронирование | Booking |
| `checkout.date` | Sana | Дата | Date |
| `checkout.time` | Vaqt | Время | Time |
| `checkout.duration` | Davomiyligi | Длительность | Duration |
| `checkout.oneHour` | 1 soat | 1 час | 1 hour |
| `checkout.total` | Jami | Итого | Total |
| `checkout.paymentType` | Toʻlov turi | Способ оплаты | Payment |
| `checkout.deposit` | Oldindan toʻlov: {{amount}} | Предоплата: {{amount}} | Deposit: {{amount}} |
| `checkout.minimum` | Minimal toʻlov: {{amount}} | Минимальная оплата: {{amount}} | Minimum payment: {{amount}} |
| `checkout.full` | Toʻliq toʻlov: {{amount}} | Полная оплата: {{amount}} | Full payment: {{amount}} |
| `checkout.remainderNote` | Qolgan {{amount}}ni keyin ilovada yoki maydonda naqd toʻlaysiz. | Остаток {{amount}} оплатите позже в приложении или наличными на поле. | Pay the remaining {{amount}} later in the app or in cash at the pitch. |
| `checkout.remainderNoteGeneric` | Qolgan summani keyin ilovada yoki maydonda naqd toʻlaysiz. | Остаток оплатите позже в приложении или наличными на поле. | Pay the rest later in the app or in cash at the pitch. |
| `checkout.fullOnly` | Bu vaqt uchun faqat toʻliq toʻlov mavjud. | Для этого времени доступна только полная оплата. | Only full payment is available for this time. |
| `checkout.card` | Karta | Карта | Card |
| `checkout.addCardFirst` | Toʻlash uchun avval karta qoʻshing | Чтобы оплатить, сначала добавьте карту | Add a card to pay |
| `checkout.cancelNote` | Oʻyin boshlanishidan {{hours}} soat oldingacha bekor qilsangiz, toʻlov toʻliq qaytariladi. Undan keyin qaytarilmaydi. | При отмене не позднее чем за {{hours}} ч до начала игры оплата вернётся полностью. Позже — не возвращается. | Cancel at least {{hours}} hours before the game and you get a full refund. After that, nothing is refunded. |
| `checkout.pay` | Toʻlash · {{amount}} | Оплатить · {{amount}} | Pay · {{amount}} |
| `checkout.paying` | Toʻlanmoqda… | Оплата… | Paying… |
| `checkout.declinedTitle` | Toʻlov amalga oshmadi | Оплата не прошла | The payment did not go through |
| `checkout.hold` | Bron {{time}} davomida saqlanadi | Бронь сохраняется ещё {{time}} | The booking is held for {{time}} |
| `checkout.holdExpired` | Bron muddati tugadi | Срок брони истёк | The hold has expired |
| `checkout.holdExpiredText` | Bron saqlanish vaqti tugadi, bu vaqt yana boʻshatildi. Vaqtni qaytadan tanlang. | Время удержания брони истекло, слот снова свободен. Выберите время заново. | The hold on this booking ran out and the slot is free again. Choose a time again. |
| `checkout.chooseAgain` | Vaqtni qayta tanlash | Выбрать время заново | Choose a time again |
| `checkout.chooseCard` | Boshqa kartani tanlang yoki yangisini qoʻshing. | Выберите другую карту или добавьте новую. | Choose another card or add a new one. |
| `checkout.retry` | Qayta urinish | Повторить | Try again |
| `checkout.otherCard` | Boshqa karta | Другая карта | Another card |
| `checkout.slotTakenTitle` | Bu vaqt band boʻlib qoldi | Это время уже заняли | This time was just taken |
| `checkout.slotTakenText` | Kimdir sizdan oldin band qildi. Boshqa vaqtni tanlang. | Кто-то забронировал раньше вас. Выберите другое время. | Someone booked it before you. Choose another time. |
| `checkout.chooseOther` | Boshqa vaqt tanlash | Выбрать другое время | Choose another time |
| `checkout.myBookings` | Bronlarim | Мои брони | My bookings |
| `checkout.checkingTitle` | Toʻlov tekshirilmoqda | Оплата проверяется | Checking the payment |
| `checkout.checkingText` | Natijani Bronlarim boʻlimida koʻrasiz. | Результат появится в разделе «Мои брони». | You will see the result in My bookings. |
| `checkout.viewBooking` | Bronni koʻrish | Открыть бронь | View the booking |
| `checkout.badLinkTitle` | Vaqt tanlanmagan | Время не выбрано | No time chosen |
| `checkout.badLinkText` | Maydon sahifasida boʻsh vaqtni tanlang. | Выберите свободное время на странице поля. | Choose a free time on the pitch page. |
| `checkout.slotGoneTitle` | Bu vaqt endi boʻsh emas | Это время больше не свободно | This time is no longer free |
| `checkout.chooseTime` | Vaqtni tanlash | Выбрать время | Choose a time |
| `favorites.emptyTitle` | Sevimli maydonlaringiz yoʻq | У вас нет избранных полей | No favourite pitches yet |
| `favorites.emptyText` | Maydon sahifasidagi yurakchani bosib, uni shu yerga saqlang. | Нажмите на сердечко на странице поля, чтобы сохранить его здесь. | Tap the heart on a pitch’s page to save it here. |
| `favorites.find` | Maydon topish | Найти поле | Find a pitch |
| `cards.add` | Karta qoʻshish | Добавить карту | Add card |
| `cards.addTitle` | Karta qoʻshish | Добавление карты | Add card |
| `cards.number` | Karta raqami | Номер карты | Card number |
| `cards.expiry` | Amal qilish muddati (OO/YY) | Срок действия (ММ/ГГ) | Expiry date (MM/YY) |
| `cards.next` | Davom etish | Продолжить | Continue |
| `cards.step1` | 1-qadam / 2 · Karta maʼlumotlari | Шаг 1 из 2 · Данные карты | Step 1 of 2 · Card details |
| `cards.step2` | 2-qadam / 2 · Tasdiqlash | Шаг 2 из 2 · Подтверждение | Step 2 of 2 · Confirmation |
| `cards.smsTitle` | SMS kodni kiriting | Введите SMS-код | Enter the SMS code |
| `cards.smsLabel` | SMS kod | SMS-код | SMS code |
| `cards.codeSent` | Kod {{phone}} raqamiga yuborildi | Код отправлен на номер {{phone}} | The code was sent to {{phone}} |
| `cards.confirm` | Tasdiqlash | Подтвердить | Confirm |
| `cards.resend` | Kodni qayta yuborish | Отправить код ещё раз | Resend the code |
| `cards.resendIn` | Kodni qayta yuborish ({{time}}) | Отправить код ещё раз ({{time}}) | Resend the code ({{time}}) |
| `cards.codeResent` | Yangi kod yuborildi | Новый код отправлен | A new code has been sent |
| `cards.privacy` | Karta maʼlumotlari MiniPolyaʼda saqlanmaydi. | Данные карты не хранятся в MiniPolya. | Card details are not stored in MiniPolya. |
| `cards.footer` | Karta maʼlumotlari MiniPolyaʼda saqlanmaydi — faqat toʻlov tokeni saqlanadi. | Данные карты не хранятся в MiniPolya — сохраняется только платёжный токен. | Card details are not stored in MiniPolya — only a payment token is kept. |
| `cards.numberLength` | Karta raqami 16 ta raqamdan iborat boʻlishi kerak | Номер карты должен состоять из 16 цифр | The card number must have 16 digits |
| `cards.numberBrand` | Faqat Uzcard (8600…) va Humo (9860…) kartalari qabul qilinadi | Принимаются только карты Uzcard (8600…) и Humo (9860…) | Only Uzcard (8600…) and Humo (9860…) cards are accepted |
| `cards.expiryShape` | Muddatni OO/YY koʻrinishida kiriting, masalan 08/28 | Введите срок в формате ММ/ГГ, например 08/28 | Enter the expiry as MM/YY, e.g. 08/28 |
| `cards.expiryPast` | Kartaning amal qilish muddati tugagan | Срок действия карты истёк | This card has expired |
| `cards.noInternet` | Internet aloqasi yoʻq | Нет подключения к интернету | No internet connection |
| `cards.noInternetHint` | Ulanishni tekshiring, qayta urinib koʻring. | Проверьте соединение и попробуйте ещё раз. | Check your connection and try again. |
| `cards.saved` | Karta qoʻshildi | Карта добавлена | Card added |
| `cards.emptyTitle` | Saqlangan kartalar yoʻq | Нет сохранённых карт | No saved cards |
| `cards.emptyText` | Karta qoʻshsangiz, keyingi toʻlovlar tezroq boʻladi. | Добавьте карту, и следующие платежи пройдут быстрее. | Add a card and your next payments will be quicker. |
| `cards.more` | Karta amallari | Действия с картой | Card actions |
| `cards.delete` | Kartani oʻchirish | Удалить карту | Delete card |
| `cards.deleteTitle` | Kartani oʻchirasizmi? | Удалить карту? | Delete this card? |
| `cards.deleteText` | {{card}} roʻyxatdan oʻchiriladi. Keyin uni qayta qoʻshishingiz mumkin. | {{card}} будет удалена из списка. Позже вы сможете добавить её снова. | {{card}} will be removed from the list. You can add it again later. |
| `cards.deleteConfirm` | Oʻchirish | Удалить | Delete |
| `cards.back` | Ortga | Назад | Back |
| `cards.deleted` | Karta oʻchirildi | Карта удалена | Card deleted |
| `bookings.status.pending` | Kutilmoqda | Ожидает оплаты | Pending |
| `bookings.status.confirmed` | Tasdiqlangan | Подтверждена | Confirmed |
| `bookings.status.completed` | Oʻtkazilgan | Состоялась | Completed |
| `bookings.status.expired` | Muddati oʻtgan | Истекла | Expired |
| `bookings.status.cancelled` | Bekor qilingan | Отменена | Cancelled |
| `bookings.upcoming` | Kelayotgan | Предстоящие | Upcoming |
| `bookings.past` | Oʻtgan | Прошедшие | Past |
| `bookings.listLabel` | Bronlar | Брони | Bookings |
| `bookings.emptyTitle` | Hali bronlar yoʻq | Броней пока нет | No bookings yet |
| `bookings.emptyText` | Maydon tanlang, vaqtni belgilang va oʻyinni boshlang. | Выберите поле, назначьте время и начинайте игру. | Pick a pitch, set a time and start playing. |
| `bookings.emptyUpcomingTitle` | Birinchi oʻyiningizni rejalashtiring! | Запланируйте свою первую игру! | Plan your first game! |
| `bookings.emptyPastTitle` | Oʻtgan bronlar yoʻq | Прошедших броней нет | No past bookings |
| `bookings.emptyPastText` | Oʻynab boʻlgan bronlaringiz shu yerda koʻrinadi. | Здесь появятся брони, по которым вы уже сыграли. | Bookings you have played will show here. |
| `bookings.findPitch` | Maydon tanlash | Выбрать поле | Pick a pitch |
| `bookings.more` | Yana koʻrsatish | Показать ещё | Show more |
| `bookings.remainder` | Qoldiq: {{amount}} | Остаток: {{amount}} | Left to pay: {{amount}} |
| `booked.headerTitle` | Bron | Бронь | Booking |
| `booked.title` | Band qilindi! | Забронировано! | Booked! |
| `booked.paid` | Toʻlandi: {{amount}} | Оплачено: {{amount}} | Paid: {{amount}} |
| `booked.remaining` | Qolgani: {{amount}} | Осталось: {{amount}} | Left to pay: {{amount}} |
| `booked.remainderNote` | Qolgan summani ilovada yoki maydonda naqd toʻlashingiz mumkin. | Остаток можно оплатить в приложении или наличными на поле. | You can pay the rest in the app or in cash at the pitch. |
| `booked.deadline` | Bekor qilish muddati: {{date}}, {{time}} gacha | Отменить можно до {{date}}, {{time}} | Free cancellation until {{date}}, {{time}} |
| `booked.toGames` | Oʻyinlarimga oʻtish | Перейти в «Мои игры» | Go to My games |
| `booked.home` | Bosh sahifa | На главную | Home |
| `booking.title` | Bron | Бронь | Booking |
| `booking.hours` | {{count}} soat | {{count}} ч | {{count}} h |
| `booking.openMap` | Xaritada ochish | Открыть на карте | Open the map |
| `booking.call` | Qoʻngʻiroq | Позвонить | Call |
| `booking.payment` | Toʻlov | Оплата | Payment |
| `booking.price` | Narx | Цена | Price |
| `booking.paid` | Toʻlangan | Оплачено | Paid |
| `booking.remaining` | Qolgan summa | Остаток | Left to pay |
| `booking.unpaid` | Toʻlanmagan | Не оплачено | Unpaid |
| `booking.paidInFull` | Toʻliq toʻlangan | Оплачено полностью | Paid in full |
| `booking.remainderTitle` | Qolgan summa: {{amount}} | Остаток: {{amount}} | Left to pay: {{amount}} |
| `booking.paidCash` | Maydonda naqd toʻlangan | Оплачено наличными на поле | Paid in cash at the pitch |
| `booking.cashSplit` | {{app}} ilovada · {{cash}} maydonda naqd | {{app}} в приложении · {{cash}} наличными на поле | {{app}} in the app · {{cash}} in cash at the pitch |
| `booking.cashNoRefund` | Naqd toʻlovlar ilova orqali qaytarilmaydi. | Наличные через приложение не возвращаются. | Cash payments are not refunded through the app. |
| `booking.payRest` | Ilovada toʻlash | Оплатить в приложении | Pay in the app |
| `booking.cashNote` | yoki maydonda naqd toʻlang | или оплатите наличными на поле | or pay in cash at the pitch |
| `booking.payNow` | Toʻlash | Оплатить | Pay |
| `booking.pendingBanner` | Toʻlovni {{time}} gacha yakunlang | Завершите оплату до {{time}} | Finish paying by {{time}} |
| `booking.pendingLeft` | Bron yana {{left}} saqlanadi | Бронь сохраняется ещё {{left}} | Held for another {{left}} |
| `booking.rules` | Bekor qilish shartlari | Условия отмены | Cancellation terms |
| `booking.rulesDeadline` | {{date}}, {{time}} gacha bekor qilsangiz, toʻlov toʻliq qaytariladi. Undan keyin qaytarilmaydi. | При отмене до {{date}}, {{time}} оплата вернётся полностью. Позже — не возвращается. | Cancel before {{date}}, {{time}} for a full refund. After that, nothing is refunded. |
| `booking.refundNow` | Hozir bekor qilsangiz: {{amount}} qaytariladi | Если отменить сейчас: вернём {{amount}} | Cancel now: {{amount}} is refunded |
| `booking.refundNowCash` | Hozir bekor qilsangiz: {{amount}} qaytariladi, naqd qismi qaytarilmaydi | Если отменить сейчас: вернём {{amount}}, наличная часть не возвращается | Cancel now: {{amount}} is refunded; the cash part is not |
| `booking.noRefundNow` | Hozir bekor qilsangiz, toʻlov qaytarilmaydi | Если отменить сейчас, оплата не вернётся | Cancel now and nothing is refunded |
| `booking.cancel` | Bronni bekor qilish | Отменить бронь | Cancel the booking |
| `booking.cancelTitle` | Bronni bekor qilasizmi? | Отменить бронь? | Cancel this booking? |
| `booking.cancelConfirm` | Ha, bekor qilish | Да, отменить | Yes, cancel |
| `booking.cancelKeep` | Yoʻq, qoldirish | Нет, оставить | No, keep it |
| `booking.cancelled` | Bron bekor qilindi | Бронь отменена | Booking cancelled |
| `booking.cancelledRefund` | Bron bekor qilindi · {{amount}} qaytarildi | Бронь отменена · возвращено {{amount}} | Booking cancelled · {{amount}} refunded |
| `booking.cancelledAt` | Bekor qilingan: {{date}}, {{time}} | Отменена: {{date}}, {{time}} | Cancelled: {{date}}, {{time}} |
| `booking.cancelReason` | Sabab: {{reason}} | Причина: {{reason}} | Reason: {{reason}} |
| `booking.payRestTitle` | Qolganini toʻlash | Доплата | Pay the rest |
| `booking.payPendingTitle` | Bronni toʻlash | Оплата брони | Pay for the booking |
| `booking.payRestButton` | Toʻlash · {{amount}} | Оплатить · {{amount}} | Pay · {{amount}} |
| `booking.restPaid` | Toʻlov qabul qilindi | Оплата принята | Payment received |
| `booking.notFoundTitle` | Bron topilmadi | Бронь не найдена | Booking not found |
| `booking.notFoundText` | Bu bron mavjud emas yoki sizga tegishli emas. | Этой брони нет или она не ваша. | This booking does not exist or is not yours. |
| `review.rate` | Oʻyinni baholang | Оцените игру | Rate the game |
| `review.rateText` | Fikringiz boshqa oʻyinchilarga maydon tanlashda yordam beradi. | Ваш отзыв поможет другим игрокам выбрать поле. | Your review helps other players choose a pitch. |
| `review.yours` | Sizning bahoyingiz | Ваша оценка | Your rating |
| `review.sheetTitle` | Maydonni baholang | Оцените поле | Rate the pitch |
| `review.star` | {{count}} yulduz | {{count}} из 5 | {{count}} of 5 |
| `review.comment` | Izoh (ixtiyoriy) | Комментарий (необязательно) | Comment (optional) |
| `review.submit` | Yuborish | Отправить | Send |
| `review.thanks` | Rahmat! Bahoyingiz qabul qilindi | Спасибо! Оценка принята | Thank you! Your rating was received |
| `games.status.open` | Raqib kutilmoqda | Ждём соперника | Waiting for an opponent |
| `games.status.confirmed` | Tasdiqlangan | Подтверждена | Confirmed |
| `games.status.completed` | Oʻtkazilgan | Состоялась | Played |
| `games.status.cancelled` | Bekor qilingan | Отменена | Cancelled |
| `games.section` | Oʻyinlar | Игры | Games |
| `games.teamGame` | Jamoa vs jamoa | Команда на команду | Team vs team |
| `games.friendsGame` | Doʻstlar oʻyini | Игра с друзьями | Friends game |
| `games.openGame` | Ochiq oʻyin | Открытая игра | Open game |
| `team.emptyTitle` | Futbol jamoangizni tuzing! | Соберите свою футбольную команду! | Build your football team! |
| `team.emptyText` | Doʻstlaringizni bir jamoaga toʻplang, raqib toping va maydonda kuch sinashing. | Объедините друзей в команду, найдите соперника и померьтесь силами на поле. | Bring your friends together, find an opponent and test yourselves on the pitch. |
| `team.create` | Jamoa yaratish | Создать команду | Create a team |
| `team.newTeam` | Yangi jamoa | Новая команда | New team |
| `team.pick` | Jamoa | Команда | Team |
| `team.members` | Aʼzolar | Участники | Members |
| `team.memberCount` | {{count}} aʼzo | {{count}} уч. | {{count}} members |
| `team.leader` | Sardor | Капитан | Captain |
| `team.member` | Aʼzo | Участник | Member |
| `team.anonymous` | Oʻyinchi | Игрок | Player |
| `team.invite` | Taklif havolasini ulashish | Поделиться приглашением | Share the invite link |
| `team.memberActions` | {{name}} — amallar | {{name}} — действия | {{name}} — actions |
| `team.remove` | Jamoadan chiqarish | Исключить из команды | Remove from the team |
| `team.removeTitle` | {{name}}ni jamoadan chiqarasizmi? | Исключить {{name}} из команды? | Remove {{name}} from the team? |
| `team.removeConfirm` | Chiqarish | Исключить | Remove |
| `team.removed` | Aʼzo chiqarildi | Участник исключён | Member removed |
| `team.delete` | Jamoani oʻchirish | Удалить команду | Delete the team |
| `team.deleteTitle` | Jamoani oʻchirasizmi? | Удалить команду? | Delete this team? |
| `team.deleteText` | {{name}} va uning aʼzolari roʻyxati oʻchiriladi. | Команда {{name}} и её состав будут удалены. | {{name}} and its member list will be deleted. |
| `team.deleteConfirm` | Oʻchirish | Удалить | Delete |
| `team.deleted` | Jamoa oʻchirildi | Команда удалена | Team deleted |
| `team.cancel` | Bekor qilish | Отмена | Cancel |
| `team.challenges` | Raqib qidirayotgan jamoalar | Команды ищут соперника | Teams looking for an opponent |
| `team.challengesEmpty` | Hozircha raqib qidirayotgan jamoa yoʻq. | Сейчас никто не ищет соперника. | No team is looking for an opponent right now. |
| `team.leaderAccepts` | Chaqiriqlarni jamoa sardori qabul qiladi. | Вызовы принимает капитан команды. | The team captain accepts challenges. |
| `team.accept` | Qabul qilish | Принять | Accept |
| `team.more` | Yana koʻrsatish | Показать ещё | Show more |
| `team.createTitle` | Jamoa yaratish | Создание команды | Create a team |
| `team.createIntro` | Siz jamoa sardori boʻlasiz. | Вы станете капитаном команды. | You will be the team captain. |
| `team.name` | Jamoa nomi | Название команды | Team name |
| `team.nameHint` | 3–24 belgi. | 3–24 символа. | 3–24 characters. |
| `team.created` | Jamoa yaratildi | Команда создана | Team created |
| `team.notFoundTitle` | Jamoa topilmadi | Команда не найдена | Team not found |
| `team.inviteSheet.title` | Taklif havolasi | Ссылка-приглашение | Invite link |
| `team.inviteSheet.text` | Havolani doʻstlaringizga yuboring — ular bosib jamoaga qoʻshiladi. | Отправьте ссылку друзьям — по ней они вступят в команду. | Send the link to your friends — they join the team by opening it. |
| `team.inviteSheet.copy` | Havoladan nusxa olish | Скопировать ссылку | Copy link |
| `team.inviteSheet.copied` | Havola nusxalandi | Ссылка скопирована | Link copied |
| `team.inviteSheet.copyFailed` | Nusxa olib boʻlmadi. Havolani bosib turib nusxalang. | Не удалось скопировать. Нажмите на ссылку и удерживайте, чтобы скопировать. | Could not copy. Press and hold the link to copy it. |
| `team.inviteSheet.share` | Telegramda ulashish | Поделиться в Telegram | Share in Telegram |
| `team.inviteSheet.shareText` | «{{team}}» jamoasiga qoʻshiling | Вступайте в команду «{{team}}» | Join the “{{team}}” team |
| `team.inviteSheet.renew` | Yangi havola yaratish | Создать новую ссылку | Create a new link |
| `team.inviteSheet.renewed` | Yangi havola tayyor. Eskisi endi ishlamaydi. | Новая ссылка готова. Старая больше не работает. | New link ready. The old one no longer works. |
| `team.inviteSheet.notConfigured` | Taklif havolasi hali sozlanmagan. | Ссылка-приглашение ещё не настроена. | The invite link is not set up yet. |
| `team.join.title` | Jamoaga qoʻshilish | Вступление в команду | Join a team |
| `team.join.invited` | Sizni jamoaga taklif qilishdi | Вас пригласили в команду | You have been invited to a team |
| `team.join.leader` | Sardor: {{name}} | Капитан: {{name}} | Captain: {{name}} |
| `team.join.members` | {{count}} aʼzo | участников: {{count}} | {{count}} members |
| `team.join.join` | Jamoaga qoʻshilish | Вступить в команду | Join the team |
| `team.join.later` | Keyinroq | Позже | Later |
| `team.join.joinedTitle` | Siz jamoaga qoʻshildingiz | Вы вступили в команду | You joined the team |
| `team.join.joinedText` | Endi «{{team}}» oʻyinlari va chatini koʻrasiz. | Теперь вы видите игры и чат «{{team}}». | You now see “{{team}}” games and chat. |
| `team.join.memberTitle` | Siz allaqachon shu jamoadasiz | Вы уже в этой команде | You are already in this team |
| `team.join.memberText` | «{{team}}» jamoasining aʼzosisiz. | Вы участник команды «{{team}}». | You are a member of “{{team}}”. |
| `team.join.toTeam` | Jamoamga oʻtish | Перейти в мою команду | Go to my team |
| `team.join.invalidTitle` | Havola yaroqsiz | Ссылка недействительна | Invalid link |
| `team.join.invalidText` | Taklif havolasi eskirgan yoki notoʻgʻri. Sardordan yangi havola soʻrang. | Ссылка устарела или неверна. Попросите капитана прислать новую. | The invite link is out of date or wrong. Ask the captain for a new one. |
| `team.join.home` | Bosh sahifaga | На главную | Go to home |
| `game.title` | Oʻyin | Игра | Game |
| `game.vs` | vs | vs | vs |
| `game.waitingOpponent` | Raqib kutilmoqda | Ждём соперника | Waiting for an opponent |
| `game.waitingText` | Raqib jamoa qabul qilishi bilan maydon band qilinadi va xabar beramiz. | Как только соперник примет вызов, поле будет забронировано, и мы сообщим. | As soon as an opponent accepts, the pitch is booked and we will let you know. |
| `game.joinPendingTitle` | Raqib jamoa toʻlovi tasdiqlanmoqda | Платёж команды-соперника подтверждается | The opposing team's payment is being confirmed |
| `game.joinPendingText` | Natija aniq boʻlgach, oʻyin shu yerda yangilanadi. | Когда результат станет известен, игра обновится здесь. | The game updates here as soon as the outcome is known. |
| `game.chat` | Chat | Чат | Chat |
| `game.chatText` | Ikkala jamoa sardorlari bilan yozishma | Переписка капитанов обеих команд | Messages between both captains |
| `game.teams` | Jamoalar | Команды | Teams |
| `game.captain` | Sardor: {{name}} | Капитан: {{name}} | Captain: {{name}} |
| `game.myPayment` | Jamoangiz toʻlovi | Оплата вашей команды | Your team's payment |
| `game.paid` | Toʻlangan | Оплачено | Paid |
| `game.refundIfNoOpponent` | Raqib topilmasa, toʻliq qaytariladi. | Если соперник не найдётся, всё вернётся полностью. | If no opponent is found, it is refunded in full. |
| `game.remainder` | Qolgan summa | Остаток | Left to pay |
| `game.paidInFull` | Toʻliq toʻlangan | Оплачено полностью | Paid in full |
| `game.cashReceived` | Naqd olindi | Получено наличными | Paid in cash |
| `game.notPaid` | Toʻlanmadi | Не оплачено | Not paid |
| `game.payRest` | Ilovada toʻlash | Оплатить в приложении | Pay in the app |
| `game.cashNote` | yoki maydonda naqd | или наличными на поле | or in cash at the pitch |
| `game.restPaid` | Qolgan summa toʻlandi | Остаток оплачен | The rest is paid |
| `game.declined` | Karta rad etildi. Boshqa karta tanlang. | Карта отклонена. Выберите другую. | The card was declined. Choose another. |
| `game.rules` | Bekor qilish shartlari | Условия отмены | Cancellation terms |
| `game.deadline` | {{date}}, {{time}} gacha bekor qilsangiz, jamoangiz toʻlagani toʻliq qaytariladi. | При отмене до {{date}}, {{time}} оплата команды вернётся полностью. | Cancel before {{date}}, {{time}} and your team gets everything back. |
| `game.refundNow` | Hozir bekor qilsangiz: {{amount}} qaytariladi | Если отменить сейчас: вернём {{amount}} | Cancel now: {{amount}} is refunded |
| `game.noRefundNow` | Hozir bekor qilsangiz, toʻlov qaytarilmaydi | Если отменить сейчас, оплата не вернётся | Cancel now and nothing is refunded |
| `game.cancel` | Oʻyinni bekor qilish | Отменить игру | Cancel the game |
| `game.cancelTitle` | Oʻyinni bekor qilasizmi? | Отменить игру? | Cancel this game? |
| `game.cancelConfirm` | Ha, bekor qilish | Да, отменить | Yes, cancel |
| `game.cancelKeep` | Yoʻq, qoldirish | Нет, оставить | No, keep it |
| `game.cancelled` | Oʻyin bekor qilindi | Игра отменена | Game cancelled |
| `game.notFoundTitle` | Oʻyin topilmadi | Игра не найдена | Game not found |
| `game.notFoundText` | Bu oʻyin mavjud emas. | Такой игры нет. | This game does not exist. |
| `game.payTitle` | Qolganini toʻlash | Доплата | Pay the rest |
| `game.payButton` | Toʻlash · {{amount}} | Оплатить · {{amount}} | Pay · {{amount}} |
| `game.unclearTitle` | Natijani tekshiring | Проверьте результат | Check the result |
| `game.unclearText` | Javob kelmadi. Toʻlov oʻtgan boʻlishi mumkin — Oʻyinlarim boʻlimida tekshiring, qayta urinmang. | Ответ не пришёл. Оплата могла пройти — проверьте «Мои игры», не повторяйте. | No answer came back. The payment may have gone through — check My games instead of trying again. |
| `game.toGames` | Oʻyinlarimga oʻtish | Перейти в «Мои игры» | Go to My games |
| `accept.title` | Raqibni qabul qilish | Принять вызов | Accept the challenge |
| `accept.rule` | Oʻyin boshlanishiga 3 soatdan kam qolganda qabul qilib boʻlmaydi. | Меньше чем за 3 часа до игры принять вызов нельзя. | A challenge cannot be accepted less than 3 hours before the game. |
| `accept.submit` | Toʻlash va qabul qilish · {{amount}} | Оплатить и принять · {{amount}} | Pay and accept · {{amount}} |
| `accept.done` | Raqib qabul qilindi — maydon band qilindi | Вызов принят — поле забронировано | Challenge accepted — the pitch is booked |
| `accept.goneTitle` | Bu chaqiriq endi mavjud emas | Этот вызов больше недоступен | This challenge is no longer available |
| `accept.goneText` | Boshqa jamoa qabul qilgan yoki chaqiriq bekor qilingan. | Его уже приняли или отменили. | Another team accepted it or it was cancelled. |
| `accept.slotTakenTitle` | Bu vaqt band boʻlib qoldi | Это время уже заняли | This time was just taken |
| `accept.tooLateTitle` | Oʻyinga 3 soatdan kam qoldi | До игры меньше 3 часов | Less than 3 hours to the game |
| `accept.backToTeam` | Jamoamga qaytish | Вернуться в команду | Back to my team |
| `accept.pendingTitle` | Toʻlov tasdiqlanmoqda | Платёж подтверждается | Payment being confirmed |
| `accept.openGame` | Oʻyinni ochish | Открыть игру | Open the game |
| `accept.leaderOnlyTitle` | Faqat sardor qabul qila oladi | Принять может только капитан | Only the captain can accept |
| `choice.title` | Qanday band qilasiz? | Как бронируете? | How do you want to book? |
| `choice.self` | Oʻzim band qilaman | Забронирую сам | Book it myself |
| `choice.selfText` | Oddiy bron · {{price}} | Обычная бронь · {{price}} | A regular booking · {{price}} |
| `choice.opponent` | Raqib jamoa qidiraman | Найду команду-соперника | Find an opposing team |
| `choice.opponentText` | Jamoa vs jamoa · narxni ikki jamoa boʻlishadi | Команда на команду · цену делят две команды | Team vs team · two teams share the price |
| `choice.note` | «Raqib jamoa qidiraman» faqat jamoa sardorlariga koʻrinadi. | «Найти соперника» видят только капитаны. | "Find an opposing team" is shown to team captains only. |
| `choice.back` | Ortga | Назад | Back |
| `opponent.title` | Raqib qidirish | Поиск соперника | Find an opponent |
| `opponent.whichTeam` | Qaysi jamoa bilan? | Какой командой? | With which team? |
| `opponent.rules` | Raqib topilguncha kartangizda summa band qilinadi, maydon esa band qilinmaydi. Raqib topilmasa, pul toʻliq qaytariladi. | Пока соперник не найден, сумма удерживается на карте, а поле не бронируется. Если соперник не найдётся, деньги вернутся полностью. | Until an opponent is found, the amount is held on your card and the pitch is not booked. If nobody accepts, you get everything back. |
| `opponent.submit` | Raqib qidirishni boshlash · {{amount}} | Начать поиск соперника · {{amount}} | Start looking for an opponent · {{amount}} |
| `opponent.started` | Raqib qidirish boshlandi | Поиск соперника начат | Looking for an opponent |
| `opponent.noLedTeam` | Raqib qidirish uchun jamoa sardori boʻlishingiz kerak. | Искать соперника может только капитан команды. | Only a team captain can look for an opponent. |
| `chat.title` | Chat | Чат | Chat |
| `chat.placeholder` | Xabar yozing… | Напишите сообщение… | Write a message… |
| `chat.input` | Xabar | Сообщение | Message |
| `chat.send` | Yuborish | Отправить | Send |
| `chat.emptyTitle` | Hali xabarlar yoʻq | Сообщений пока нет | No messages yet |
| `chat.emptyText` | Raqib jamoa sardori bilan oʻyinni kelishib oling. | Договоритесь об игре с капитаном соперников. | Agree on the game with the other captain. |
| `chat.closed` | Chat faqat tasdiqlangan oʻyinda ochiq. | Чат открыт только для подтверждённой игры. | Chat is open only for a confirmed game. |
| `chat.you` | Siz | Вы | You |
| `owner.tabs.schedule` | Jadval | Расписание | Schedule |
| `owner.tabs.stadium` | Maydonim | Моё поле | My pitch |
| `owner.tabs.report` | Hisobot | Отчёт | Report |
| `owner.tabs.profile` | Profil | Профиль | Profile |
| `owner.tabsLabel` | Ega rejimi boʻlimlari | Разделы режима владельца | Owner mode sections |
| `owner.pickStadium` | Maydon | Поле | Pitch |
| `owner.noStadiumTitle` | Sizda hali maydon yoʻq | У вас пока нет поля | You have no pitch yet |
| `owner.noStadiumText` | Maydon qoʻshing — admin tekshirgach, oʻyinchilar uni koʻradi. | Добавьте поле — после проверки админом его увидят игроки. | Add a pitch — players see it once an admin approves it. |
| `owner.addStadium` | Yangi maydon qoʻshish | Добавить поле | Add a pitch |
| `owner.status.pending` | Koʻrib chiqilmoqda | На проверке | Under review |
| `owner.status.approved` | Faol | Активно | Active |
| `owner.status.rejected` | Rad etildi | Отклонено | Rejected |
| `owner.status.blocked` | Bloklangan | Заблокировано | Blocked |
| `owner.banner.pending` | Maydon admin tomonidan koʻrib chiqilmoqda. Tasdiqlangach, oʻyinchilar uni koʻradi. | Поле проверяет администратор. После одобрения его увидят игроки. | An admin is reviewing the pitch. Players see it once it is approved. |
| `owner.banner.rejected` | Maydon rad etildi. | Поле отклонено. | The pitch was rejected. |
| `owner.banner.blocked` | Maydon bloklangan va oʻyinchilarga koʻrinmaydi. | Поле заблокировано и не видно игрокам. | The pitch is blocked and hidden from players. |
| `owner.banner.reason` | Sabab: {{reason}} | Причина: {{reason}} | Reason: {{reason}} |
| `owner.section.info` | Maʼlumotlar | Данные | Details |
| `owner.section.infoText` | Nomi, telefon, joylashuv, manzil | Название, телефон, расположение, адрес | Name, phone, location, address |
| `owner.section.photos` | Rasmlar | Фото | Photos |
| `owner.section.hours` | Ish vaqti | Часы работы | Opening hours |
| `owner.section.prices` | Narxlar | Цены | Prices |
| `owner.section.pricesText` | Asosiy narx: {{price}} | Базовая цена: {{price}} | Base price: {{price}} |
| `owner.section.terms` | Bron shartlari | Условия брони | Booking terms |
| `owner.section.closures` | Yopiq kunlar | Закрытые дни | Closed days |
| `owner.section.closuresText` | Rejalashtirilgan yopilishlar | Запланированные закрытия | Planned closures |
| `owner.section.hoursText` | Ochilish va yopilish vaqti | Время открытия и закрытия | Opening and closing time |
| `owner.section.termsText` | Platforma bilan kelishilgan | Согласованы с платформой | Agreed with the platform |
| `owner.section.photosText` | Kamida 3 ta, koʻpi bilan 10 ta, birinchisi — muqova | От 3 до 10, первое — обложка | 3 to 10, the first is the cover |
| `owner.section.facilities` | Qulayliklar | Удобства | Facilities |
| `owner.section.facilitiesText` | Qulayliklar va qoʻshimcha maʼlumot | Удобства и дополнительная информация | Facilities and more details |
| `owner.soonDetail` | Tez orada — server bu maʼlumotni egaga hali bermaydi | Скоро — сервер пока не отдаёт эти данные владельцу | Coming soon — the server does not give the owner this yet |
| `owner.save` | Saqlash | Сохранить | Save |
| `owner.saved` | Saqlandi | Сохранено | Saved |
| `owner.cancel` | Bekor qilish | Отмена | Cancel |
| `owner.remove` | Oʻchirish | Удалить | Delete |
| `owner.removeItem` | {{item}} — oʻchirish | {{item}} — удалить | {{item}} — delete |
| `owner.add` | Qoʻshish | Добавить | Add |
| `owner.field.name` | Maydon nomi | Название поля | Pitch name |
| `owner.field.address` | Manzil | Адрес | Address |
| `owner.field.district` | Tuman | Район | District |
| `owner.field.format` | Format | Формат | Format |
| `owner.field.surface` | Qoplama | Покрытие | Surface |
| `owner.field.phone` | Telefon | Телефон | Phone |
| `owner.field.description` | Qoʻshimcha maʼlumot | Дополнительная информация | More details |
| `owner.field.open` | Ochilish | Открытие | Opens |
| `owner.field.close` | Yopilish | Закрытие | Closes |
| `owner.field.price` | Soatlik narx (soʻm) | Цена за час (сум) | Price per hour (soʻm) |
| `owner.field.priceHint` | Oʻyinchilar uchun narx karta toʻlovi bilan biroz yuqoriroq koʻrinadi. | Игроки увидят цену немного выше — с учётом оплаты картой. | Players see a slightly higher price that covers the card payment. |
| `owner.field.day` | Kun | День | Day |
| `owner.field.from` | Dan | С | From |
| `owner.field.to` | Gacha | До | To |
| `owner.field.startDate` | Boshlanish sanasi | Дата начала | Start date |
| `owner.field.endDate` | Tugash sanasi | Дата окончания | End date |
| `owner.field.reason` | Sabab (ixtiyoriy) | Причина (необязательно) | Reason (optional) |
| `owner.field.clientName` | Mijoz ismi | Имя клиента | Client name |
| `owner.field.clientPhone` | Mijoz telefoni | Телефон клиента | Client phone |
| `owner.field.time` | Vaqt | Время | Time |
| `owner.field.cashPaid` | Naqd toʻlandi | Оплачено наличными | Paid in cash |
| `owner.field.descriptionPlaceholder` | Masalan: kirish joyi, oʻyin qoidalari, boshqa qulayliklar | Например: где вход, правила игры, другие удобства | For example: where the entrance is, house rules, other facilities |
| `owner.field.landmark` | Moʻljal (ixtiyoriy) | Ориентир (необязательно) | Landmark (optional) |
| `owner.field.landmarkPlaceholder` | Masalan: Novza metro bekati yonida | Например: рядом с метро «Новза» | For example: next to Novza metro station |
| `owner.field.districtPlaceholder` | Tumanni tanlang | Выберите район | Choose a district |
| `owner.field.counter` | {{count}}/{{max}} | {{count}}/{{max}} | {{count}}/{{max}} |
| `owner.field.addressPlaceholder` | Masalan: Bunyodkor koʻchasi 12 | Например: улица Бунёдкор, 12 | For example: 12 Bunyodkor street |
| `owner.field.namePlaceholder` | Masalan: Chilonzor Sport Maydoni | Например: Chilonzor Sport Maydoni | For example: Chilonzor Sport Maydoni |
| `owner.prices.title` | Narxlar | Цены | Prices |
| `owner.prices.empty` | Alohida narx qoidalari yoʻq — asosiy narx amal qiladi. | Отдельных правил нет — действует базовая цена. | No special rules — the base price applies. |
| `owner.prices.add` | Narx qoidasi qoʻshish | Добавить правило цены | Add a price rule |
| `owner.prices.player` | Oʻyinchiga: {{price}} | Для игрока: {{price}} | For players: {{price}} |
| `owner.prices.added` | Narx qoidasi qoʻshildi | Правило добавлено | Price rule added |
| `owner.prices.removed` | Narx qoidasi oʻchirildi | Правило удалено | Price rule removed |
| `owner.prices.edit` | Narx qoidasini oʻzgartirish | Изменить правило цены | Edit price rule |
| `owner.prices.updated` | Narx qoidasi saqlandi | Правило цены сохранено | Price rule saved |
| `owner.prices.editBase` | Asosiy narxni oʻzgartirish | Изменить базовую цену | Change the base price |
| `owner.prices.base` | Asosiy narx | Базовая цена | Base price |
| `owner.prices.baseText` | Narx qoidalari qamramagan barcha soatlar uchun. Oʻyinchilar narxi shundan hisoblanadi. | Для всех часов, которые не попадают в правила цены. Цена для игроков считается от неё. | For every hour no price rule covers. The player price is worked out from it. |
| `owner.closures.title` | Yopiq kunlar | Закрытые дни | Closed days |
| `owner.closures.empty` | Rejalashtirilgan yopilish yoʻq. | Закрытий не запланировано. | No closures planned. |
| `owner.closures.add` | Yopiq kun qoʻshish | Добавить закрытие | Add a closure |
| `owner.closures.allDay` | Butun kun | Весь день | All day |
| `owner.closures.added` | Yopiq kun qoʻshildi | Закрытие добавлено | Closure added |
| `owner.closures.removed` | Yopiq kun oʻchirildi | Закрытие удалено | Closure removed |
| `owner.schedule.free` | Boʻsh | Свободно | Free |
| `owner.schedule.closed` | Yopiq | Закрыто | Closed |
| `owner.schedule.past` | Oʻtgan | Прошло | Past |
| `owner.schedule.summary` | Band: {{booked}}/{{total}} · Tushum: {{revenue}} | Занято: {{booked}}/{{total}} · Выручка: {{revenue}} | Booked: {{booked}}/{{total}} · Revenue: {{revenue}} |
| `owner.schedule.walkIn` | Qoʻlda band qilish | Забронировать вручную | Add a walk-in |
| `owner.schedule.waitingGame` | {{team}} raqib kutmoqda | {{team}} ждёт соперника | {{team}} is waiting for an opponent |
| `owner.schedule.empty` | Bu kunga bronlar yoʻq. | На этот день броней нет. | No bookings for this day. |
| `owner.schedule.walkInTitle` | Qoʻlda band qilish | Ручная бронь | Walk-in booking |
| `owner.schedule.walkInDone` | Bron qoʻshildi | Бронь добавлена | Booking added |
| `owner.schedule.noFreeHour` | Bu kunda boʻsh soat yoʻq. | В этот день свободных часов нет. | No free hour on this day. |
| `owner.schedule.waitingWarning` | Bu soatda jamoa raqib kutmoqda. Qoʻlda band qilsangiz, ularning oʻyini bekor qilinadi va pul qaytariladi. | В этот час команда ждёт соперника. Ручная бронь отменит их игру и вернёт деньги. | A team is waiting for an opponent at this hour. A walk-in cancels their game and refunds them. |
| `owner.schedule.waitingShort` | Jamoa kutmoqda | Команда ждёт | A team is waiting |
| `owner.booking.title` | Bron tafsilotlari | Детали брони | Booking details |
| `owner.booking.player` | Oʻyinchi (ilova) | Игрок (приложение) | Player (app) |
| `owner.booking.walkIn` | Qoʻlda | Вручную | Walk-in |
| `owner.booking.price` | Sizning narxingiz | Ваша цена | Your price |
| `owner.booking.paidInApp` | Ilovada toʻlangan | Оплачено в приложении | Paid in the app |
| `owner.booking.cashDue` | Naqd olinadi | Получить наличными | To collect in cash |
| `owner.booking.cashReceived` | Naqd olindi | Получено наличными | Cash received |
| `owner.booking.receives` | Sizga tushadi | Вы получите | You receive |
| `owner.booking.cash` | Naqd olindi | Наличные получены | Cash received |
| `owner.booking.call` | Qoʻngʻiroq | Позвонить | Call |
| `owner.booking.cancel` | Bronni bekor qilish | Отменить бронь | Cancel the booking |
| `owner.booking.cancelTitle` | Bronni bekor qilasizmi? | Отменить бронь? | Cancel this booking? |
| `owner.booking.cancelText` | Oʻyinchiga karta orqali toʻlagan hamma pul qaytariladi. | Игроку вернутся все деньги, оплаченные картой. | The player gets back everything paid by card. |
| `owner.booking.cancelled` | Bron bekor qilindi | Бронь отменена | Booking cancelled |
| `owner.booking.playerPays` | Oʻyinchi toʻlaydi | Игрок платит | The player pays |
| `owner.booking.cashDone` | Naqd toʻlov qayd etildi | Оплата наличными записана | Cash payment recorded |
| `owner.booking.cashConfirmText` | Mijozdan {{amount}} naqd olinganini tasdiqlaysizmi? | Подтверждаете, что получили от клиента {{amount}} наличными? | Confirm that you received {{amount}} in cash from the client? |
| `owner.report.today` | Bugun | Сегодня | Today |
| `owner.report.week` | Hafta | Неделя | Week |
| `owner.report.month` | Oy | Месяц | Month |
| `owner.report.periods` | Davr | Период | Period |
| `owner.report.bookings` | Bronlar | Брони | Bookings |
| `owner.report.revenue` | Tushum | Выручка | Revenue |
| `owner.report.rating` | Reyting | Рейтинг | Rating |
| `owner.report.occupancy` | Bandlik | Загрузка | Occupancy |
| `owner.report.unpaid` | Toʻlanmagan qoldiqlar | Неоплаченные остатки | Unpaid remainders |
| `owner.report.chartTitle` | Kunlik tushum | Выручка по дням | Daily revenue |
| `owner.report.chartWindow` | Davr | Период | Period |
| `owner.report.days` | {{count}} kun | {{count}} дн. | {{count}} days |
| `owner.report.chartTotal` | Davr boʻyicha jami | Всего за период | Total for the period |
| `owner.report.bookingCount` | {{count}} ta bron | броней: {{count}} | {{count}} bookings |
| `owner.report.date` | Sana | Дата | Date |
| `owner.report.inApp` | Ilovada toʻlangan | Оплачено в приложении | Paid in the app |
| `owner.report.inCash` | Naqd olindi | Получено наличными | Cash received |
| `owner.report.outstanding` | Naqd olinadi | Получить наличными | To collect in cash |
| `owner.report.unpaidEmpty` | Toʻlanmagan qoldiqlar yoʻq. | Неоплаченных остатков нет. | Nothing is still owed. |
| `owner.report.owes` | Qolgan: {{amount}} | Осталось: {{amount}} | Still owed: {{amount}} |
| `owner.report.cash` | Naqd olindi | Получено наличными | Cash received |
| `owner.profile.playerMode` | Oʻyinchi rejimiga qaytish | Вернуться в режим игрока | Back to player mode |
| `owner.profile.playerModeText` | Maydon band qilish va jamoa oʻyinlari | Бронирование полей и командные игры | Book pitches and play team games |
| `owner.profile.payouts` | Toʻlovlar | Выплаты | Payouts |
| `owner.profile.badge` | Maydon egasi · {{count}} maydon | Владелец · полей: {{count}} | Pitch owner · {{count}} pitches |
| `owner.profile.sectionStadium` | Maydon | Поле | Pitch |
| `owner.profile.myStadiums` | Maydonlarim | Мои поля | My pitches |
| `owner.profile.count` | {{count}} ta | {{count}} | {{count}} |
| `owner.profile.switchStadium` | Maydonni tanlang | Выберите поле | Choose a pitch |
| `owner.wizard.title` | Maydon qoʻshish | Добавить поле | Add a pitch |
| `owner.wizard.next` | Davom etish | Продолжить | Continue |
| `owner.wizard.submit` | Tekshiruvga yuborish | Отправить на проверку | Send for review |
| `owner.wizard.sentTitle` | Arizangiz qabul qilindi | Заявка принята | Application received |
| `owner.wizard.sentText` | Barcha rasmlar yuklandi. Administrator maydoningizni tekshirib, siz bilan telefon orqali bogʻlanadi. | Все фото загружены. Администратор проверит поле и свяжется с вами по телефону. | All photos are uploaded. An administrator will review your pitch and call you. |
| `owner.wizard.toStadium` | Maydonimni koʻrish | Посмотреть моё поле | View my pitch |
| `owner.wizard.toProfile` | Profilga qaytish | Вернуться в профиль | Back to Profile |
| `owner.wizard.progress` | {{n}}/{{total}} · {{name}} | {{n}}/{{total}} · {{name}} | {{n}}/{{total}} · {{name}} |
| `owner.wizard.progressLabel` | {{total}} qadamdan {{n}}-qadam | Шаг {{n}} из {{total}} | Step {{n}} of {{total}} |
| `owner.wizard.steps.basics` | Asosiy | Основное | Basics |
| `owner.wizard.steps.location` | Joylashuv | Расположение | Location |
| `owner.wizard.steps.photos` | Rasmlar | Фото | Photos |
| `owner.wizard.steps.facilities` | Qulayliklar | Удобства | Facilities |
| `owner.wizard.steps.hours` | Ish vaqti va narx | Часы работы и цена | Hours and price |
| `owner.wizard.steps.review` | Koʻrib chiqish | Проверка | Review |
| `owner.wizard.titles.basics` | Maydon haqida | О поле | About the pitch |
| `owner.wizard.titles.location` | Maydon qayerda? | Где находится поле? | Where is the pitch? |
| `owner.wizard.titles.photos` | Maydon rasmlari | Фото поля | Pitch photos |
| `owner.wizard.titles.facilities` | Maydonda nimalar bor? | Что есть на поле? | What does the pitch have? |
| `owner.wizard.titles.hours` | Qachon ochiq va necha pul? | Когда открыто и сколько стоит? | When is it open and what does it cost? |
| `owner.wizard.titles.review` | Hammasi toʻgʻrimi? | Всё верно? | Is everything right? |
| `owner.wizard.facilitiesText` | Maydoningizda bor narsalarni belgilang | Отметьте, что есть на вашем поле | Tick what your pitch has |
| `owner.wizard.edit` | Tahrirlash | Изменить | Edit |
| `owner.wizard.editSection` | {{section}} — tahrirlash | {{section}} — изменить | {{section}} — edit |
| `owner.wizard.open` | Ochilish | Открытие | Opens |
| `owner.wizard.close` | Yopilish | Закрытие | Closes |
| `owner.wizard.earlier` | {{label}}: bir soat oldin | {{label}}: на час раньше | {{label}}: one hour earlier |
| `owner.wizard.later` | {{label}}: bir soat keyin | {{label}}: на час позже | {{label}}: one hour later |
| `owner.wizard.everyDay` | Har kuni {{open}} – {{close}} | Ежедневно {{open}} – {{close}} | Every day {{open}} – {{close}} |
| `owner.wizard.everyDayHours` | Har kuni {{open}} – {{close}} · {{count}} soat | Ежедневно {{open}} – {{close}} · {{count}} ч | Every day {{open}} – {{close}} · {{count}} h |
| `owner.wizard.hoursNote` | Faqat butun soatlar, 24 soatlik format. Yarim tundan keyin yopilish qoʻllab-quvvatlanmaydi. | Только целые часы, 24-часовой формат. Работа после полуночи не поддерживается. | Whole hours only, 24-hour format. Closing after midnight is not supported. |
| `owner.wizard.yourPrice` | Sizning narxingiz (1 soat) | Ваша цена (1 час) | Your price (1 hour) |
| `owner.wizard.priceHint` | 10 000 dan 5 000 000 soʻmgacha | От 10 000 до 5 000 000 сум | From 10 000 to 5 000 000 UZS |
| `owner.wizard.playerPriceNote` | Oʻyinchilar karta toʻlovi hisobiga biroz yuqoriroq narxni koʻradi. | Игроки видят немного более высокую цену — из-за оплаты картой. | Players see a slightly higher price because of the card payment. |
| `owner.wizard.reviewHours` | Ish vaqti | Часы работы | Opening hours |
| `owner.wizard.reviewPrice` | Sizning narxingiz | Ваша цена | Your price |
| `owner.wizard.perHour` | {{price}} / soat | {{price}} / час | {{price}} / hour |
| `owner.wizard.photosCount` | Rasmlar · {{count}} | Фото · {{count}} | Photos · {{count}} |
| `owner.wizard.noFacilities` | Belgilanmagan | Не отмечено | None ticked |
| `owner.wizard.mapPreview` | Maydon joyi xaritada | Место поля на карте | The pitch on the map |
| `owner.wizard.termsNote` | Oldindan toʻlov va bekor qilish shartlari platforma bilan kelishiladi. | Предоплата и условия отмены согласовываются с платформой. | The deposit and cancellation terms are agreed with the platform. |
| `owner.wizard.leaveTitle` | Maydon qoʻshishni toʻxtatasizmi? | Прервать добавление поля? | Stop adding the pitch? |
| `owner.wizard.leaveText` | Kiritgan maʼlumotlaringiz saqlanmaydi. | Введённые данные не сохранятся. | What you entered will not be saved. |
| `owner.wizard.leave` | Chiqish | Выйти | Leave |
| `owner.wizard.stay` | Davom etish | Продолжить | Keep going |
| `owner.wizard.created` | Maydon yaratildi | Поле создано | Pitch created |
| `owner.wizard.uploadingTitle` | Rasmlar yuklanmoqda | Загружаем фото | Uploading photos |
| `owner.wizard.uploadingText` | Rasmlar birma-bir yuklanmoqda. Hammasi yuklangach, ariza tekshiruvga yuboriladi. | Фото загружаются по одному. Когда загрузятся все, заявка уйдёт на проверку. | The photos upload one by one. Once all are uploaded, the application goes for review. |
| `owner.wizard.uploadedCount` | {{done}}/{{total}} yuklandi | Загружено {{done}} из {{total}} | {{done}} of {{total}} uploaded |
| `owner.wizard.failedCount` | {{count}} ta xato | Ошибок: {{count}} | {{count}} failed |
| `owner.wizard.photoN` | Rasm {{n}} | Фото {{n}} | Photo {{n}} |
| `owner.wizard.photoCover` | Rasm {{n}} · Muqova | Фото {{n}} · Обложка | Photo {{n}} · Cover |
| `owner.wizard.status.done` | Yuklandi | Загружено | Uploaded |
| `owner.wizard.status.failed` | Yuklanmadi | Не загружено | Not uploaded |
| `owner.wizard.status.queued` | Navbatda | В очереди | Waiting |
| `owner.wizard.leaveNote` | Chiqib ketsangiz ham boʻladi — qolgan rasmlarni Maydonim → Rasmlar boʻlimida yuklaysiz. | Можно выйти — оставшиеся фото загрузите в разделе Моё поле → Фото. | You can leave — upload the rest in My pitch → Photos. |
| `owner.wizard.finishLater` | Keyinroq tugatish | Закончить позже | Finish later |
| `owner.wizard.callNumber` | Shu raqamga qoʻngʻiroq qilamiz | Позвоним на этот номер | We will call this number |
| `owner.wizard.wrongNumber` | Raqam notoʻgʻrimi? | Номер неверный? | Wrong number? |
| `owner.wizard.updateInProfile` | Profilda yangilang | Обновите в профиле | Update it in Profile |
| `owner.wizard.nextSteps` | Keyingi qadamlar | Что дальше | Next steps |
| `owner.wizard.stepCall` | Qoʻngʻiroq | Звонок | A call |
| `owner.wizard.stepContract` | Shartnoma | Договор | Contract |
| `owner.wizard.stepLive` | Maydon ilovada chiqadi | Поле появляется в приложении | The pitch appears in the app |
| `owner.wizard.toHome` | Bosh sahifa | Главная | Home |
| `owner.discount.title` | Narxni oʻzgartirish | Изменить цену | Change price |
| `owner.discount.open` | {{time}} narxini oʻzgartirish | Изменить цену на {{time}} | Change the {{time}} price |
| `owner.discount.percent` | Chegirma (%) | Скидка (%) | Discount (%) |
| `owner.discount.hint` | 1 dan 100 gacha | От 1 до 100 | 1 to 100 |
| `owner.discount.playersSee` | Oʻyinchilar koʻradi | Игроки видят | Players see |
| `owner.discount.note` | Bu soat uchun narxni chegirma bilan pasaytirish mumkin. Oʻyinchilar narxi chegirmadan keyin hisoblanadi. | Цену на этот час можно снизить скидкой. Цена для игроков рассчитывается после скидки. | You can lower this hour’s price with a discount. The player price is worked out after the discount. |
| `owner.discount.name` | {{time}} chegirmasi | Скидка на {{time}} | {{time}} discount |
| `owner.discount.saved` | Chegirma saqlandi | Скидка сохранена | Discount saved |
| `owner.discount.remove` | Chegirmani olib tashlash | Убрать скидку | Remove discount |
| `owner.discount.removed` | Chegirma olib tashlandi | Скидка убрана | Discount removed |
| `owner.editItem` | {{item}} — oʻzgartirish | {{item}} — изменить | {{item}} — edit |
| `owner.gameCash.title` | Jamoalar toʻlovi | Оплата команд | Team payments |
| `owner.gameCash.owes` | {{team}} · Naqd olinadi: {{amount}} | {{team}} · Получить наличными: {{amount}} | {{team}} · To collect in cash: {{amount}} |
| `owner.gameCash.paid` | {{team}} · Toʻlangan | {{team}} · Оплачено | {{team}} · Paid |
| `owner.gameCash.button` | Naqd olindi · {{amount}} | Получено наличными · {{amount}} | Cash received · {{amount}} |
| `owner.gameCash.confirmTitle` | Naqd toʻlovni tasdiqlash | Подтвердите оплату наличными | Confirm cash payment |
| `owner.gameCash.confirmText` | {{team}} jamoasidan {{amount}} naqd olinganini tasdiqlaysizmi? | Подтверждаете, что получили {{amount}} наличными от команды {{team}}? | Confirm that you received {{amount}} in cash from {{team}}? |
| `owner.gameCash.confirm` | Tasdiqlash | Подтвердить | Confirm |
| `owner.gameCash.done` | Naqd toʻlov qayd etildi | Оплата наличными записана | Cash payment recorded |
| `owner.contract.title` | Toʻlovlar va shartnoma | Выплаты и договор | Payouts and contract |
| `owner.contract.readOnly` | Faqat koʻrish uchun — oʻzgartirish uchun bizga yozing | Только просмотр — чтобы изменить, напишите нам | Read only — write to us to change it |
| `owner.contract.legalType` | Yuridik shakl | Юридическая форма | Legal form |
| `owner.contract.atmos` | ATMOS shartnomasi | Договор ATMOS | ATMOS contract |
| `owner.contract.notSet` | Kiritilmagan | Не указано | Not set |
| `owner.contract.payoutNote` | Ilova orqali toʻlovlar shartnoma boʻyicha hisobingizga oʻtkaziladi. | Оплаты через приложение перечисляются на ваш счёт по договору. | Payments made in the app are transferred to your account under the contract. |
| `owner.contract.support` | Qoʻllab-quvvatlashga yozish | Написать в поддержку | Write to support |
| `owner.contract.status.none` | Yoʻq | Нет | None |
| `owner.contract.status.pending` | Jarayonda | В процессе | In progress |
| `owner.contract.status.signed` | Imzolangan | Подписан | Signed |
| `owner.contract.legal.yatt` | YaTT | ИП | Sole proprietor |
| `owner.contract.legal.mchj` | MChJ | ООО | LLC |
| `owner.contract.legal.self_employed` | Oʻzini oʻzi band qilgan | Самозанятый | Self-employed |
| `owner.reviews.title` | Sharhlar | Отзывы | Reviews |
| `owner.reviews.count` | {{count}} ta sharh | отзывов: {{count}} | {{count}} reviews |
| `owner.reviews.emptyTitle` | Hozircha sharhlar yoʻq | Отзывов пока нет | No reviews yet |
| `owner.reviews.emptyText` | Oʻyinchilar oʻynagandan keyin maydoningizni baholaydi. | Игроки оценивают поле после игры. | Players rate your pitch after they play. |
| `owner.reviews.yourReply` | Sizning javobingiz | Ваш ответ | Your reply |
| `owner.reviews.reply` | Javob berish | Ответить | Reply |
| `owner.reviews.replyTitle` | Sharhga javob | Ответ на отзыв | Reply to the review |
| `owner.reviews.replyLabel` | Javobingiz | Ваш ответ | Your reply |
| `owner.reviews.send` | Yuborish | Отправить | Send |
| `owner.reviews.sent` | Javob yuborildi | Ответ отправлен | Reply sent |
| `owner.hours.note` | Soatlik bronlar shu oraliqda ochiladi. Alohida kunlarni «Yopiq kunlar» boʻlimida yoping. | Почасовые брони открываются в этом промежутке. Отдельные дни закрывайте в разделе «Закрытые дни». | Hourly bookings open within these hours. Close single days in “Closed days”. |
| `owner.hours.saved` | Ish vaqti saqlandi | Часы работы сохранены | Opening hours saved |
| `owner.terms.minimum` | Oldindan toʻlov | Предоплата | Deposit |
| `owner.terms.playerPays` | Oʻyinchilar uchun: {{amount}} | Для игроков: {{amount}} | Players pay: {{amount}} |
| `owner.terms.title` | Bron shartlari | Условия бронирования | Booking terms |
| `owner.terms.agreed` | Platforma bilan kelishilgan | Согласованы с платформой | Agreed with the platform |
| `owner.terms.cancel` | Bepul bekor qilish | Бесплатная отмена | Free cancellation |
| `owner.terms.cancelValue` | Boshlanishiga {{count}} soat qolguncha | До {{count}} ч до начала | Up to {{count}} h before the start |
| `owner.terms.note` | Oldindan toʻlov va bekor qilish shartlari platforma bilan telefon orqali kelishiladi. Oʻzgartirish uchun bizga yozing. | Предоплату и условия отмены согласовывают с платформой по телефону. Чтобы изменить их, напишите нам. | The deposit and cancellation terms are agreed with the platform by phone. To change them, write to us. |
| `owner.terms.support` | Qoʻllab-quvvatlashga yozish | Написать в поддержку | Write to support |
| `owner.terms.platformDefault` | Platforma standarti | Стандарт платформы | Platform default |
| `owner.photos.text` | Kamida 3 ta, koʻpi bilan 10 ta rasm. Birinchisi — muqova. | От 3 до 10 фото. Первое — обложка. | 3 to 10 photos. The first is the cover. |
| `owner.photos.uploaded` | Rasm yuklandi | Фото загружено | Photo uploaded |
| `owner.photos.deleted` | Rasm oʻchirildi | Фото удалено | Photo deleted |
| `owner.photos.emptyTitle` | Hozircha rasm yoʻq | Фото пока нет | No photos yet |
| `owner.photos.emptyText` | Maydon rasmlari oʻyinchilarga tanlashda yordam beradi. | Фото поля помогают игрокам выбрать. | Photos help players choose your pitch. |
| `owner.photos.alt` | {{n}}-rasm | Фото {{n}} | Photo {{n}} |
| `owner.photos.cover` | Muqova | Обложка | Cover |
| `owner.photos.makeCover` | Muqova qilish | Сделать обложкой | Make cover |
| `owner.photos.delete` | {{n}}-rasmni oʻchirish | Удалить фото {{n}} | Delete photo {{n}} |
| `owner.photos.left` | {{n}}-rasmni chapga surish | Сдвинуть фото {{n}} влево | Move photo {{n}} left |
| `owner.photos.right` | {{n}}-rasmni oʻngga surish | Сдвинуть фото {{n}} вправо | Move photo {{n}} right |
| `owner.photos.add` | Rasm qoʻshish | Добавить фото | Add a photo |
| `owner.photos.hint` | Telefondagi istalgan rasm · yuklashdan oldin siqiladi | Любое фото с телефона · сжимается перед загрузкой | Any photo from your phone · compressed before upload |
| `owner.photos.counter` | {{count}}/{{max}} | {{count}}/{{max}} | {{count}}/{{max}} |
| `owner.photos.notImage` | Bu fayl rasm emas | Этот файл — не изображение | This file is not an image |
| `owner.photos.tooLarge` | Rasm 5 MB dan katta | Фото больше 5 МБ | The photo is larger than 5 MB |
| `owner.photos.tooMany` | Koʻpi bilan 10 ta rasm | Не больше 10 фото | At most 10 photos |
| `owner.photos.preparing` | Tayyorlanmoqda | Подготовка | Preparing |
| `owner.photos.progress` | {{percent}}% | {{percent}}% | {{percent}}% |
| `owner.photos.failed` | Yuklanmadi | Не загружено | Not uploaded |
| `owner.photos.retry` | {{n}}-rasmni qayta yuklash | Загрузить фото {{n}} снова | Upload photo {{n}} again |
| `owner.photos.makeCoverN` | {{n}}-rasmni muqova qilish | Сделать фото {{n}} обложкой | Make photo {{n}} the cover |
| `owner.rules.nameLength` | Nomi 3 dan 150 belgigacha boʻlsin | Название — от 3 до 150 символов | The name must be 3 to 150 characters |
| `owner.rules.addressLength` | Manzil 5 dan 300 belgigacha boʻlsin | Адрес — от 5 до 300 символов | The address must be 5 to 300 characters |
| `owner.rules.districtRequired` | Tumanni tanlang | Выберите район | Choose a district |
| `owner.rules.phoneFormat` | Raqamni toʻliq kiriting, masalan: +998 90 123 45 67 | Введите номер полностью, например: +998 90 123 45 67 | Enter the full number, for example: +998 90 123 45 67 |
| `owner.rules.locationRequired` | Maydon joyini xaritada belgilang | Отметьте поле на карте | Mark the pitch on the map |
| `owner.rules.outsideUzbekistan` | Joy Oʻzbekiston hududida boʻlishi kerak | Место должно быть в Узбекистане | The location must be in Uzbekistan |
| `owner.rules.priceRange` | Narx 10 000 dan 5 000 000 soʻmgacha boʻlsin | Цена — от 10 000 до 5 000 000 сум | The price must be between 10 000 and 5 000 000 UZS |
| `owner.rules.hoursOrder` | Yopilish vaqti ochilishdan keyin boʻlsin. Yarim tundan keyin yopilish qoʻllab-quvvatlanmaydi. | Закрытие должно быть позже открытия. Работа после полуночи не поддерживается. | Closing must be after opening. Closing after midnight is not supported. |
| `owner.rules.descriptionLength` | Koʻpi bilan 500 belgi | Не более 500 символов | At most 500 characters |
| `owner.rules.landmarkLength` | Koʻpi bilan 150 belgi | Не более 150 символов | At most 150 characters |
| `owner.rules.photosMin` | Kamida 3 ta rasm qoʻshing | Добавьте не меньше 3 фото | Add at least 3 photos |
| `owner.location.mapTitle` | Xaritada belgilang | Отметьте на карте | Mark it on the map |
| `owner.location.mapLabel` | Xarita: maydon joyini belgilash uchun bosing | Карта: нажмите, чтобы отметить поле | Map: tap to mark the pitch |
| `owner.location.pin` | Maydon joyi | Место поля | Pitch location |
| `owner.location.noPoint` | Joy belgilanmagan — xaritaga bosing | Место не отмечено — нажмите на карту | No location yet — tap the map |
| `owner.location.myLocation` | Joriy joylashuvim | Моё местоположение | My location |
| `owner.location.denied` | Joylashuvga ruxsat berilmadi. Telegram sozlamalarida ruxsat bering yoki xaritada belgilang. | Доступ к геолокации не разрешён. Разрешите его в настройках Telegram или отметьте место на карте. | Location access was not allowed. Allow it in Telegram settings or mark the place on the map. |
| `owner.location.unavailable` | Joylashuvni aniqlab boʻlmadi. Xaritada belgilang. | Не удалось определить местоположение. Отметьте место на карте. | Couldn't find your location. Mark the place on the map. |
| `owner.location.linkLabel` | Xarita havolasi | Ссылка на карту | Map link |
| `owner.location.linkPlaceholder` | Google yoki Yandex havolasi | Ссылка Google или Яндекс Карт | Google or Yandex Maps link |
| `owner.location.linkShort` | Toʻliq havolani qoʻying yoki xaritada belgilang | Вставьте полную ссылку или отметьте место на карте | Paste the full link or mark the place on the map |
| `owner.location.linkInvalid` | Havoladan joyni topib boʻlmadi. Xaritada belgilang. | По ссылке не удалось найти место. Отметьте его на карте. | Couldn't find a place in this link. Mark it on the map. |
| `owner.location.zoomIn` | Yaqinlashtirish | Приблизить | Zoom in |
| `owner.location.zoomOut` | Uzoqlashtirish | Отдалить | Zoom out |
| `owner.facilities.saved` | Qulayliklar saqlandi | Удобства сохранены | Facilities saved |
| `owner.mark.chip.paidInFull` | Toʻliq toʻlangan | Оплачено полностью | Paid in full |
| `owner.mark.chip.cashReceived` | Naqd olindi | Получено наличными | Cash received |
| `owner.mark.chip.notPaid` | Toʻlanmadi | Не оплачено | Not paid |
| `owner.mark.chip.remainder` | Naqd olinadi: {{amount}} | Получить наличными: {{amount}} | To collect in cash: {{amount}} |
| `owner.mark.cash` | Naqd olindi | Получено наличными | Cash received |
| `owner.mark.notPaid` | Toʻlanmadi | Не оплачено | Not paid |
| `owner.mark.back` | Ortga | Назад | Back |
| `owner.mark.about` | {{who}} · {{time}} · {{stadium}}. | {{who}} · {{time}} · {{stadium}}. | {{who}} · {{time}} · {{stadium}}. |
| `owner.mark.cashNote` | Tasdiqlangach bron «Naqd olindi» boʻladi. Bugun oxirigacha bekor qilish mumkin. | После подтверждения бронь будет отмечена «Получено наличными». Отменить можно до конца дня. | Once confirmed the booking shows “Cash received”. You can undo it until the end of today. |
| `owner.mark.notPaidTitle` | Toʻlanmadi deb belgilash | Отметить как неоплаченную | Mark as not paid |
| `owner.mark.notPaidText` | Mijoz qolgan {{amount}}ni toʻlamaganini belgilaysizmi? | Отметить, что клиент не заплатил остаток {{amount}}? | Mark that the client did not pay the remaining {{amount}}? |
| `owner.mark.notPaidNote` | Jarima olinmaydi, oʻyinchi qoldiqni keyin ilovada toʻlashi mumkin. Bugun oxirigacha bekor qilish mumkin. | Штраф не взимается, игрок может оплатить остаток позже в приложении. Отменить можно до конца дня. | No penalty is charged; the player can still pay the rest in the app. You can undo it until the end of today. |
| `owner.mark.notPaidDone` | Toʻlanmadi deb belgilandi | Отмечено как неоплаченное | Marked as not paid |
| `owner.mark.undoDone` | Belgi bekor qilindi | Отметка отменена | Mark undone |
| `owner.mark.cashMarked` | Naqd olindi | Получено наличными | Cash received |
| `owner.mark.cashMarkedAmount` | Naqd olindi · {{amount}} | Получено наличными · {{amount}} | Cash received · {{amount}} |
| `owner.mark.notPaidMarked` | Toʻlanmadi deb belgilangan | Отмечено как неоплаченное | Marked as not paid |
| `owner.mark.undoUntil` | Bugun {{time}} gacha bekor qilish mumkin | Можно отменить сегодня до {{time}} | You can undo it until {{time}} today |
| `owner.mark.undo` | Bekor qilish | Отменить | Undo |
| `owner.mark.adminOnly` | Belgini endi faqat administrator oʻzgartira oladi | Изменить отметку теперь может только администратор | Only an admin can change the mark now |
| `owner.mark.teamNotPaidText` | {{team}} jamoasi qolgan {{amount}}ni toʻlamaganini belgilaysizmi? | Отметить, что команда {{team}} не заплатила остаток {{amount}}? | Mark that {{team}} did not pay the remaining {{amount}}? |
| `owner.mark.teamCashNote` | Tasdiqlangach jamoa toʻlovi «Naqd olindi» boʻladi. Bugun oxirigacha bekor qilish mumkin. | После подтверждения оплата команды будет отмечена «Получено наличными». Отменить можно до конца дня. | Once confirmed the team's payment shows “Cash received”. You can undo it until the end of today. |
| `owner.mark.teamNotPaidNote` | Jarima olinmaydi, jamoa sardori qoldiqni keyin ilovada toʻlashi mumkin. Bugun oxirigacha bekor qilish mumkin. | Штраф не взимается, капитан команды может оплатить остаток позже в приложении. Отменить можно до конца дня. | No penalty is charged; the team captain can still pay the rest in the app. You can undo it until the end of today. |
| `notifications.title` | Bildirishnomalar | Уведомления | Notifications |
| `notifications.unreadValue` | {{count}} ta yangi | новых: {{count}} | {{count}} new |
| `notifications.unread` | oʻqilmagan | не прочитано | unread |
| `notifications.readAll` | Hammasini oʻqilgan deb belgilash | Отметить все прочитанными | Mark all as read |
| `notifications.emptyTitle` | Bildirishnomalar yoʻq | Уведомлений нет | No notifications |
| `notifications.emptyText` | Bronlar, oʻyinlar va toʻlovlar haqidagi xabarlar shu yerda chiqadi. | Здесь появятся сообщения о бронях, играх и платежах. | News about your bookings, games and payments will appear here. |
| `notifications.types.booking_confirmed` | Bron tasdiqlandi | Бронь подтверждена | Booking confirmed |
| `notifications.types.booking_cancelled` | Bron bekor qilindi | Бронь отменена | Booking cancelled |
| `notifications.types.booking_reminder` | Bron eslatmasi | Напоминание о брони | Booking reminder |
| `notifications.types.booking_expired` | Bron muddati oʻtdi | Срок брони истёк | Booking expired |
| `notifications.types.game_confirmed` | Oʻyin tasdiqlandi | Игра подтверждена | Game confirmed |
| `notifications.types.game_cancelled` | Oʻyin bekor qilindi | Игра отменена | Game cancelled |
| `notifications.types.game_player_joined` | Oʻyinga qoʻshilishdi | К игре присоединились | Someone joined your game |
| `notifications.types.game_player_left` | Oʻyinchi chiqib ketdi | Игрок вышел | A player left |
| `notifications.types.game_payment_received` | Oʻyin uchun toʻlov qabul qilindi | Оплата за игру получена | Game payment received |
| `notifications.types.game_opponent_left` | Raqib chiqib ketdi | Соперник вышел | The opponent left |
| `notifications.types.review_reply` | Sharhingizga javob berildi | Ответ на ваш отзыв | Reply to your review |
| `notifications.types.stadium_approved` | Maydoningiz tasdiqlandi | Ваше поле одобрено | Your pitch was approved |
| `notifications.types.stadium_rejected` | Maydoningiz rad etildi | Ваше поле отклонено | Your pitch was rejected |
| `notifications.types.owner_application_status` | Arizangiz koʻrib chiqildi | Ваша заявка рассмотрена | Your application was reviewed |
| `notifications.types.promotion_new` | Yangi aksiya | Новая акция | New promotion |
| `notifications.types.other` | Yangi xabar | Новое сообщение | New message |
| `phonePage.current` | Hozirgi raqam: {{phone}} | Текущий номер: {{phone}} | Current number: {{phone}} |
| `phonePage.shareTitle` | Telegram orqali ulashing | Поделитесь через Telegram | Share via Telegram |
| `phonePage.shareText` | Raqamingiz Telegram hisobingizdan olinadi — kiritish shart emas. | Номер возьмётся из вашего аккаунта Telegram — вводить не нужно. | Your number is taken from your Telegram account — no typing needed. |
| `phonePage.share` | Raqamni ulashish | Поделиться номером | Share my number |
| `phonePage.or` | yoki qoʻlda kiriting | или введите вручную | or type it in |
| `phonePage.shared` | Raqam saqlandi | Номер сохранён | Number saved |
| `phonePage.notReceived` | Raqam hali kelmadi. Qoʻlda kiriting yoki birozdan soʻng qayta urinib koʻring. | Номер ещё не пришёл. Введите его вручную или попробуйте чуть позже. | The number has not arrived yet. Type it in or try again in a moment. |
| `help.title` | Yordam | Помощь | Help |
| `help.supportTitle` | Savolingiz bormi? | Есть вопрос? | Have a question? |
| `help.supportText` | Qoʻllab-quvvatlash xizmatiga Telegramʼda yozing. | Напишите в поддержку в Telegram. | Write to support on Telegram. |
| `help.supportSoon` | Qoʻllab-quvvatlash chati tez orada qoʻshiladi. | Чат поддержки скоро появится. | A support chat is coming soon. |
| `help.write` | @{{username}} ga yozish | Написать @{{username}} | Message @{{username}} |
| `help.faq` | Koʻp soʻraladigan savollar | Частые вопросы | Frequently asked questions |
| `help.q.booking` | Qanday bron qilaman? | Как забронировать? | How do I book? |
| `help.q.cancel` | Bekor qilish va pulni qaytarish | Отмена и возврат денег | Cancelling and refunds |
| `help.q.cash` | Qolganini naqd toʻlash | Оплата остатка наличными | Paying the rest in cash |
| `help.q.teams` | Jamoa jamoaga qarshi oʻyin | Игра команда на команду | Team vs team games |
| `help.q.stadium` | Maydonimni qanday qoʻshaman? | Как добавить своё поле? | How do I add my pitch? |
| `help.a.booking` | Maydonlar boʻlimida maydonni tanlang, kun va bir soatlik vaqtni belgilang, soʻng kartangiz bilan toʻlang. Bir necha soat kerak boʻlsa, har biri uchun alohida bron qiling. | В разделе «Поля» выберите поле, день и час, затем оплатите картой. Если нужно несколько часов, бронируйте каждый отдельно. | In Pitches choose a pitch, a day and an hour, then pay by card. Need several hours? Book each one separately. |
| `help.a.cancel` | Oʻyinlarim → bron → «Bekor qilish». Qancha pul qaytishi bekor qilishdan oldin bron sahifasida koʻrsatiladi — u maydonning bekor qilish shartlariga va oʻyingacha qolgan vaqtga bogʻliq. Pul kartangizga qaytariladi. | Мои игры → бронь → «Отменить». Сумма возврата показывается на странице брони до отмены — она зависит от условий поля и времени до игры. Деньги вернутся на карту. | My games → booking → “Cancel”. The refund is shown on the booking page before you cancel — it depends on the pitch's cancellation terms and how long is left before the game. The money goes back to your card. |
| `help.a.cash` | Agar maydon oldindan toʻlovga ruxsat bersa, bron qilishda faqat bir qismini toʻlaysiz. Qolganini oʻyin kuni maydonda naqd berishingiz yoki ilovada «Qolganini toʻlash» orqali karta bilan toʻlashingiz mumkin. | Если поле разрешает предоплату, при бронировании вы платите только часть. Остаток можно отдать наличными на поле в день игры или оплатить картой в приложении через «Оплатить остаток». | If the pitch allows a deposit, you pay only part of the price when booking. Pay the rest in cash at the pitch on the day, or by card in the app with “Pay the rest”. |
| `help.a.teams` | Jamoam boʻlimida jamoa yarating va doʻstlaringizni taklif havolasi bilan qoʻshing. Sardor vaqt tanlab raqib qidiradi; boshqa jamoa qabul qilsa, oʻyin tasdiqlanadi va maydon narxi ikki jamoa orasida boʻlinadi. | В разделе «Моя команда» создайте команду и пригласите друзей по ссылке. Капитан выбирает время и ищет соперника; когда другая команда принимает вызов, игра подтверждается, а стоимость поля делится между командами. | In My team create a team and invite friends with the invite link. The captain picks a time and looks for an opponent; when another team accepts, the game is confirmed and the pitch price is split between the teams. |
| `help.a.stadium` | Profil → «Maydon qoʻshish». Maʼlumotlarni toʻldirib yuboring — maydon koʻrib chiqiladi va tasdiqlangach oʻyinchilarga koʻrinadi. Shundan soʻng Profil orqali ega rejimiga oʻtasiz. | Профиль → «Добавить поле». Заполните данные и отправьте — поле проверят, и после одобрения его увидят игроки. Затем через Профиль вы перейдёте в режим владельца. | Profile → “Add a pitch”. Fill in the details and send — the pitch is reviewed, and once approved players can see it. Then switch to owner mode from Profile. |
| `about.title` | Ilova haqida | О приложении | About |
| `about.version` | Versiya {{version}} | Версия {{version}} | Version {{version}} |
| `about.terms` | Foydalanish shartlari | Условия использования | Terms of use |
| `about.privacy` | Maxfiylik siyosati | Политика конфиденциальности | Privacy policy |
| `about.copyright` | © 2026 MiniPolya · Toshkent | © 2026 MiniPolya · Ташкент | © 2026 MiniPolya · Tashkent |
| `legal.terms.general.title` | Umumiy qoidalar | Общие положения | General |
| `legal.terms.general.text` | MiniPolya — Toshkentdagi futbol maydonlarini onlayn bron qilish xizmati. Ilovadan foydalanib, siz ushbu shartlarga rozilik bildirasiz. | MiniPolya — сервис онлайн-бронирования футбольных полей в Ташкенте. Пользуясь приложением, вы соглашаетесь с этими условиями. | MiniPolya is an online booking service for football pitches in Tashkent. By using the app you agree to these terms. |
| `legal.terms.booking.title` | Bron va toʻlov | Бронь и оплата | Booking and payment |
| `legal.terms.booking.text` | Bron toʻlov qabul qilingandan keyin tasdiqlanadi. Siz bron oynasida koʻrsatilgan narxni toʻlaysiz; qoʻshimcha toʻlov olinmaydi. | Бронь подтверждается после оплаты. Вы платите цену, указанную при бронировании; дополнительных сборов нет. | A booking is confirmed once it is paid. You pay the price shown when booking; there are no extra charges. |
| `legal.terms.cancel.title` | Bekor qilish va qaytarish | Отмена и возврат | Cancelling and refunds |
| `legal.terms.cancel.text` | Har bir maydonning bekor qilish shartlari bron sahifasida koʻrsatiladi. Qaytariladigan summa bekor qilishdan oldin aniq koʻrsatiladi. | Условия отмены каждого поля указаны на странице брони. Сумма возврата показывается до отмены. | Each pitch's cancellation terms are shown on the booking page. The refund is shown before you cancel. |
| `legal.terms.owners.title` | Maydon egalari | Владельцы полей | Pitch owners |
| `legal.terms.owners.text` | Maydon egasi maydon haqidagi maʼlumotlar, narxlar va ish vaqti toʻgʻriligi uchun javob beradi. Maydonlar tasdiqlangandan keyingina oʻyinchilarga koʻrinadi. | Владелец отвечает за точность данных о поле, цен и часов работы. Поля видны игрокам только после одобрения. | Owners are responsible for accurate pitch details, prices and opening hours. Pitches are visible to players only after approval. |
| `legal.terms.changes.title` | Oʻzgarishlar | Изменения | Changes |
| `legal.terms.changes.text` | Shartlar oʻzgarsa, yangi tahriri shu sahifada eʼlon qilinadi. | Если условия изменятся, новая редакция будет опубликована на этой странице. | If these terms change, the new version is published on this page. |
| `legal.privacy.collect.title` | Qanday maʼlumot yigʻamiz | Какие данные мы собираем | What we collect |
| `legal.privacy.collect.text` | Telegram identifikatoringiz, siz kiritgan ism, familiya va telefon raqam, bronlar va toʻlovlar tarixi. | Ваш идентификатор Telegram, указанные вами имя, фамилию и телефон, историю броней и платежей. | Your Telegram id, the first name, last name and phone you enter, and your booking and payment history. |
| `legal.privacy.use.title` | Nima uchun | Зачем | Why |
| `legal.privacy.use.text` | Bron qilish, toʻlovlarni amalga oshirish, maydon egasi siz bilan bogʻlanishi va bildirishnomalar yuborish uchun. | Чтобы бронировать и проводить платежи, чтобы владелец поля мог с вами связаться, и для уведомлений. | To make bookings and payments, so the pitch owner can reach you, and to send notifications. |
| `legal.privacy.share.title` | Kim bilan baham koʻramiz | С кем мы делимся | Who we share it with |
| `legal.privacy.share.text` | Bron qilgan maydon egasi ismingiz va telefon raqamingizni koʻradi. Karta maʼlumotlari faqat toʻlov tizimida saqlanadi — biz ularni koʻrmaymiz. | Владелец забронированного поля видит ваше имя и телефон. Данные карты хранятся только у платёжной системы — мы их не видим. | The owner of a pitch you book sees your name and phone. Card details are kept only by the payment provider — we never see them. |
| `legal.privacy.keep.title` | Saqlash | Хранение | How long |
| `legal.privacy.keep.text` | Maʼlumotlar xizmat ishlashi uchun kerak boʻlgan muddat davomida saqlanadi. | Данные хранятся столько, сколько нужно для работы сервиса. | Data is kept for as long as the service needs it to work. |
| `legal.privacy.contact.title` | Bogʻlanish | Связь | Contact |
| `legal.privacy.contact.text` | Maʼlumotlaringiz boʻyicha savollar uchun Yordam boʻlimidagi qoʻllab-quvvatlash chatiga yozing. | По вопросам о ваших данных пишите в чат поддержки в разделе «Помощь». | For questions about your data, write to the support chat in Help. |


## Home, maps, walk-ins, phone banner (2026-11-09)

| Key | uz | ru | en |
|---|---|---|---|
| `home.otherDate` | Boshqa sana | Другая дата | Other date |
| `home.pickDateTitle` | Sanani tanlang | Выберите дату | Choose a date |
| `home.vs` | vs | vs | vs |
| `home.opponentWanted` | Raqib kutilmoqda | Ждём соперника | Waiting for an opponent |
| `stadiums.noFreeSlots` | Bu kunga boʻsh vaqt yoʻq | На этот день свободного времени нет | No free time on this day |
| `stadiums.dayMonth` | {{day}}-{{month}} | {{day}} {{month}} | {{month}} {{day}} |
| `stadiums.allTitle` | Maydonlar | Поля | Pitches |
| `stadiums.allCount` | Maydonlar · {{count}} | Поля · {{count}} | Pitches · {{count}} |
| `phoneBanner.title` | Telefon raqamingizni ulashing | Поделитесь номером телефона | Share your phone number |
| `phoneBanner.send` | Telegram orqali yuborish | Отправить через Telegram | Send via Telegram |
| `phoneBanner.type` | Raqamni kiritish | Ввести номер | Type it in |
| `owner.walkIn.price` | Narx, soʻm | Цена, сум | Price, soʻm |
| `owner.walkIn.status` | Toʻlov holati | Статус оплаты | Payment status |
| `owner.walkIn.unpaid` | Toʻlanmagan | Не оплачено | Unpaid |
| `owner.walkIn.paid` | Toʻlangan | Оплачено | Paid |
| `owner.mark.paid` | Toʻlandi | Оплачено | Paid |
| `about.yandexTerms` | Yandex Xaritalar foydalanish shartlari | Условия использования Яндекс Карт | Yandex Maps terms of use |
| `stadium.mapTapHint` | Surish uchun xaritaga bosing | Нажмите, чтобы двигать карту | Tap to move the map |
| `stadium.showMap` | Xaritani koʻrsatish | Показать карту | Show map |
| `stadium.location` | Joylashuv | Местоположение | Location |
| `owner.hours.day.mon` | Du | Пн | Mon |
| `owner.hours.day.tue` | Se | Вт | Tue |
| `owner.hours.day.wed` | Ch | Ср | Wed |
| `owner.hours.day.thu` | Pa | Чт | Thu |
| `owner.hours.day.fri` | Ju | Пт | Fri |
| `owner.hours.day.sat` | Sh | Сб | Sat |
| `owner.hours.day.sun` | Ya | Вс | Sun |
| `owner.hours.nextDay` | {{time}} (ertasi kuni) | {{time}} (на следующий день) | {{time}} (next day) |
| `owner.hours.closedShort` | yopiq | закрыто | closed |
| `owner.hours.everyDay` | Har kuni {{hours}} | Ежедневно {{hours}} | Every day {{hours}} |
| `owner.hours.otherDays` | boshqa kunlar {{hours}} | в остальные дни {{hours}} | other days {{hours}} |
| `owner.hours.modeSame` | Har kuni bir xil | Одинаково каждый день | Same every day |
| `owner.hours.modePerDay` | Har kun alohida | По дням недели | Per day of the week |
| `owner.hours.mode` | Ish vaqti rejimi | Режим работы | Opening hours mode |
| `owner.hours.closedSwitch` | Yopiq | Закрыто | Closed |
| `owner.hours.dayHours` | {{day}} ish vaqti | Часы работы: {{day}} | {{day}} opening hours |
| `owner.hours.note` | Soatlik bronlar shu oraliqda ochiladi. Yarim tundan keyingi soatlar shu kunning kechasiga tegishli. Alohida kunlarni «Yopiq kunlar» boʻlimida yoping. | Почасовые брони открываются в этом диапазоне. Часы после полуночи относятся к ночи этого дня. Отдельные дни закрывайте в разделе «Закрытые дни». | Hourly bookings open in this range. The hours after midnight belong to that day’s night. Close individual days under “Closed days”. |
| `owner.rules.closeTooLate` | Yarim tundan keyin yopilish eng kechi 06:00 boʻlishi mumkin. | Закрытие после полуночи возможно не позже 06:00. | Closing after midnight must be 06:00 at the latest. |
| `owner.rules.hoursGap` | Bir kun yopilishi bilan keyingi kun ochilishi orasida kamida 1 soat boʻlsin. | Между закрытием одного дня и открытием следующего должен быть минимум 1 час. | There must be at least 1 hour between one day closing and the next opening. |
| `owner.rules.hoursAllClosed` | Kamida bitta kun ochiq boʻlishi kerak. | Хотя бы один день должен быть рабочим. | At least one day must be open. |
| `owner.rules.hoursWeek` | Haftaning yettala kuni toʻldirilishi kerak. | Нужно заполнить все семь дней недели. | All seven days of the week are needed. |
| `owner.rules.hoursOrder` | Yopilish vaqti ochilishdan keyin boʻlsin. | Время закрытия должно быть после открытия. | Closing must be after opening. |
| `owner.wizard.hoursNote` | Faqat butun soatlar, 24 soatlik format. Yarim tundan keyin yopilish ham mumkin (eng kechi 06:00). | Только целые часы, 24-часовой формат. Закрытие после полуночи возможно (не позже 06:00). | Whole hours only, 24-hour format. Closing after midnight is allowed (06:00 at the latest). |
| `slots.night` | tun | ночь | night |
| `slots.nightHint` | Yarim tundan keyingi soatlar shu kunning kechasiga tegishli. | Часы после полуночи относятся к ночи этого дня. | Hours after midnight belong to this day’s night. |
| `bookings.workingNight` | ({{weekday}} kechasi) | (ночь, {{weekday}}) | ({{weekday}} night) |

## Team level, Teams section and chat (2026-11-19)

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `format.dayMonth` | {{day}}-{{month}} | {{day}}-{{month}} | {{day}}-{{month}} |
| `team.level.title` | Jamoa darajasi | Уровень команды | Team level |
| `team.level.unset` | Daraja belgilanmagan | Уровень не указан | Level not set |
| `team.level.havaskor.name` | Havaskor | Любители | Amateur |
| `team.level.havaskor.text` | Doʻstlar bilan dam olish uchun oʻynaymiz | Играем с друзьями для удовольствия | We play with friends, for fun |
| `team.level.orta.name` | Oʻrta | Средний | Intermediate |
| `team.level.orta.text` | Muntazam oʻynaymiz, yaxshi tayyorgarlik | Играем регулярно, готовимся к матчам | We play regularly and prepare well |
| `team.level.professional.name` | Professional | Профессионалы | Professional |
| `team.level.professional.text` | Turnir darajasi, kuchli jamoa | Турнирный уровень, сильная команда | Tournament level, a strong side |
| `team.levelBanner.title` | Jamoangiz darajasini belgilang | Укажите уровень команды | Set your team level |
| `team.levelBanner.text` | Shunda raqiblar sizga mos jamoani tezroq topadi. | Так соперники быстрее найдут подходящую команду. | Opponents will find a team that matches you faster. |
| `team.levelBanner.action` | Belgilash | Указать | Set it |
| `team.levelSheet.title` | Jamoa darajasi | Уровень команды | Team level |
| `team.levelSheet.save` | Saqlash | Сохранить | Save |
| `team.levelSaved` | Daraja saqlandi | Уровень сохранён | Level saved |
| `team.levelFilter.label` | Daraja boʻyicha | По уровню | By level |
| `team.levelFilter.all` | Hammasi | Все | All |
| `team.levelConfirm.title` | Bu jamoa {{level}} darajada. Davom etasizmi? | У этой команды уровень «{{level}}». Продолжить? | This team plays at {{level}} level. Continue? |
| `team.levelConfirm.text` | Darajalar har xil, lekin oʻyin baribir oʻtkaziladi. | Уровни разные, но игра всё равно состоится. | The levels differ, but the game goes ahead all the same. |
| `team.levelConfirm.continue` | Davom etish | Продолжить | Continue |
| `team.nextGame.title` | Keyingi oʻyin | Следующая игра | Next game |
| `team.nextGame.opponent` | Raqib: {{name}} | Соперник: {{name}} | Opponent: {{name}} |
| `team.nextGame.waiting` | Raqib kutilmoqda | Ждём соперника | Waiting for an opponent |
| `team.inviteCard.title` | Aʼzo taklif qilish | Пригласить участника | Invite a member |
| `team.inviteCard.text` | Havolani yuboring — doʻstlaringiz bir bosishda qoʻshiladi. | Отправьте ссылку — друзья присоединятся в одно касание. | Send the link — your friends join in one tap. |
| `team.findOpponent` | Raqib qidirish | Найти соперника | Find an opponent |
| `team.leaderCreatesGames` | Oʻyinlarni faqat sardor yaratadi | Игры создаёт только капитан | Only the captain creates games |
| `team.captain` | Sardor: {{name}} | Капитан: {{name}} | Captain: {{name}} |
| `team.membersCount` | Aʼzolar ({{count}}) | Участники ({{count}}) | Members ({{count}}) |
| `team.stats.played` | Oʻynalgan oʻyinlar | Сыграно игр | Games played |
| `team.stats.upcoming` | Kutilayotgan | Предстоящие | Upcoming |
| `team.leave` | Jamoadan chiqish | Выйти из команды | Leave the team |
| `team.leaveTitle` | Jamoadan chiqasizmi? | Выйти из команды? | Leave the team? |
| `team.leaveText` | «{{name}}» jamoasidan chiqasiz. Qaytish uchun sardordan havola soʻrang. | Вы выйдете из команды «{{name}}». Чтобы вернуться, попросите ссылку у капитана. | You will leave {{name}}. To come back, ask the captain for a link. |
| `team.leaveConfirm` | Chiqish | Выйти | Leave |
| `team.left` | Jamoadan chiqdingiz | Вы вышли из команды | You left the team |
| `chat.today` | Bugun | Сегодня | Today |
| `chat.yesterday` | Kecha | Вчера | Yesterday |
| `chat.newMessages` | Yangi xabarlar | Новые сообщения | New messages |
| `chat.sending` | Yuborilmoqda | Отправляется | Sending |
| `chat.failed` | Yuborilmadi. Qayta urinish uchun bosing | Не отправлено. Нажмите, чтобы повторить | Not sent. Tap to try again |
| `chat.older` | Eski xabarlar yuklanmoqda | Загружаем старые сообщения | Loading earlier messages |
| `chat.openGame` | Oʻyinni ochish | Открыть игру | Open the game |
| `chat.emptyTitle` | Hali xabar yoʻq | Сообщений пока нет | No messages yet |
| `chat.emptyText` | Raqib jamoa bilan kelishib oling! | Договоритесь с командой соперника! | Agree the details with the other team! |
| `chat.system.gameConfirmed` | Oʻyin tasdiqlandi | Игра подтверждена | The game is confirmed |
| `chat.system.teamJoined` | {{team}} qoʻshildi | {{team}} присоединилась | {{team}} joined |

## Card payments: duplicate card, wrong code, owner not connected (2026-11-26)

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `errors.cardAlreadyAdded` | Bu karta allaqachon qoʻshilgan. | Эта карта уже добавлена. | This card has already been added. |
| `errors.wrongOtp` | Tasdiqlash kodi notoʻgʻri. Toʻlov oʻtmadi, qaytadan urinib koʻring. | Неверный код подтверждения. Оплата не прошла, попробуйте ещё раз. | Wrong confirmation code. The payment did not go through; please try again. |
| `errors.ownerNotConnected` | Maydon egasi hali karta orqali toʻlov qabul qila olmaydi. Pul yechilmadi. | Владелец площадки пока не может принимать оплату картой. Деньги не списаны. | The pitch owner cannot accept card payments yet. Nothing was charged. |

## Own stadium at checkout, card form (2026-11-30)

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `errors.ownStadium` | Bu sizning maydoningiz. Uni band qilish uchun ega rejimida qoʻlda bron qoʻshing. | Это ваша площадка. Чтобы занять её, добавьте бронь вручную в режиме владельца. | This is your pitch. To take it, add a manual booking in owner mode. |
| `errors.cardNotSupported` (changed) | Bu turdagi karta qoʻllab-quvvatlanmaydi. | Карты этого типа не поддерживаются. | This type of card is not supported. |
| `cards.numberBrand` (changed) | Bu turdagi karta qoʻllab-quvvatlanmaydi | Карты этого типа не поддерживаются | This type of card is not supported |
| `cards.numberPlaceholder` | 0000 0000 0000 0000 | 0000 0000 0000 0000 | 0000 0000 0000 0000 |
| `cards.expiryPlaceholder` | OO/YY | ММ/ГГ | MM/YY |
| `cards.supported` | Uzcard va Humo kartalari | Карты Uzcard и Humo | Uzcard and Humo cards |
| `cards.previewHolder` | Karta | Карта | Card |
| `checkout.ownStadiumTitle` | Bu sizning maydoningiz | Это ваша площадка | This is your pitch |
| `checkout.ownStadiumText` | Oʻz maydoningizni oʻyinchi sifatida band qila olmaysiz. Ega rejimida «Jadval»dan qoʻlda bron qoʻshing. | Свою площадку нельзя забронировать как игрок. Добавьте бронь вручную в режиме владельца, в «Расписании». | You cannot book your own pitch as a player. Add a manual booking in owner mode, under the schedule. |
| `checkout.toOwnerMode` | Ega rejimiga oʻtish | Перейти в режим владельца | Switch to owner mode |

## Service fees and payment options (2026-11-30)

New keys for the service-fee model (checkout breakdown, option cards, team hold, game page,
receipt link) and three owner strings whose meaning changed (no gross-up any more:
`owner.prices.receives` replaces the use of `owner.prices.player`, `owner.wizard.playerPriceNote`
and `owner.terms.playerPays` were rewritten). Uzbek written for this change, not from the design.

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `checkout.fullTitle` | Toʻliq toʻlov | Полная оплата | Full payment |
| `checkout.minimumTitle` | Minimal toʻlov | Минимальная оплата | Minimum payment |
| `checkout.minimumNote` | Hozir {{now}}, qolgani {{rest}} oʻyin kuni (karta yoki naqd) | Сейчас {{now}}, остальные {{rest}} в день игры (картой или наличными) | {{now}} now, the remaining {{rest}} on game day (card or cash) |
| `checkout.fullNote` | Hammasi hozir toʻlanadi, keyin hech narsa qolmaydi | Всё сразу, потом платить ничего не нужно | All of it now, nothing left to pay later |
| `checkout.fullOnlyBelowFee` | Bu maydonning minimal toʻlovi xizmat haqidan katta emas, shuning uchun faqat toʻliq toʻlov mavjud. | Минимальная оплата этого поля не больше сервисного сбора, поэтому доступна только полная оплата. | This pitch’s minimum is not above the service fee, so only full payment is available. |
| `checkout.fullOnlyAboveFull` | Minimal toʻlov toʻliq narxdan kam emas, shuning uchun faqat toʻliq toʻlov mavjud. | Минимальная оплата не меньше полной цены, поэтому доступна только полная оплата. | The minimum is not below the full price, so only full payment is available. |
| `checkout.breakdown` | Narx tafsiloti | Из чего складывается цена | Price breakdown |
| `checkout.pitchPrice` | Maydon narxi | Стоимость поля | Pitch price |
| `checkout.serviceFee` | Xizmat haqi | Сервисный сбор | Service fee |
| `checkout.payNow` | Hozir toʻlanadi | К оплате сейчас | Due now |
| `team.pitchShare` | Maydon ulushi (yarmi) | Доля поля (половина) | Pitch share (half) |
| `team.holdExplain` | Raqib topilguncha pul kartangizda bloklanadi. Raqib qoʻshilsa yechiladi, topilmasa toʻliq qaytariladi. | Пока соперник не найден, деньги заблокированы на вашей карте. Если соперник присоединится — они спишутся, если нет — вернутся полностью. | Until an opponent is found, the money is blocked on your card. It is charged when an opponent joins and returned in full if none is found. |
| `game.payRest` | Qoldiqni toʻlash | Оплатить остаток | Pay the rest |
| `game.teamsPayment` | Jamoalar toʻlovi | Оплата команд | Teams’ payments |
| `game.paidNow` | Hozir toʻlangan | Оплачено сейчас | Paid now |
| `game.optionFull` | Toʻliq | Полная | Full |
| `game.optionMinimum` | Minimal | Минимальная | Minimum |
| `game.side` | {{side}} tomoni | Сторона {{side}} | Side {{side}} |
| `booking.pitchRental` | Maydon ijarasi | Аренда поля | Pitch rental |
| `booking.receipt` | Chekni koʻrish | Посмотреть чек | View receipt |
| `owner.prices.receives` | Karta orqali toʻlanganda sizga tushadi: {{amount}} (ATMOS komissiyasidan keyin) | При оплате картой вы получите: {{amount}} (после комиссии ATMOS) | Paid by card, you receive: {{amount}} (after the ATMOS fee) |
| `owner.wizard.playerPriceNote` | Oʻyinchilar aynan shu narxni koʻradi. Platformaning xizmat haqi ustiga alohida qoʻshiladi va sizdan olinmaydi; karta toʻlovida ATMOS komissiyasi sizning qismingizdan olinadi. | Игроки видят именно эту цену. Сервисный сбор платформы добавляется сверху отдельно и с вас не берётся; при оплате картой комиссия ATMOS удерживается из вашей части. | Players see exactly this price. The platform’s service fee is added on top separately and is not taken from you; on card payments ATMOS takes its fee from your part. |
| `owner.terms.playerPays` | Oʻyinchi hozir toʻlaydi: {{amount}} (xizmat haqi ichida) | Игрок платит сейчас: {{amount}} (сервисный сбор внутри) | The player pays now: {{amount}} (service fee included) |
| `booking.ended.byUser` | Bron bekor qilindi | Бронь отменена | Booking cancelled |
| `booking.ended.byOwner` | Maydon egasi bronni bekor qildi | Владелец поля отменил бронь | The pitch owner cancelled the booking |
| `booking.ended.opponentLeft` | Raqib jamoa chiqib ketdi, bron bekor qilindi | Команда соперника вышла, бронь отменена | The other team left, so the booking was cancelled |
| `booking.ended.expired` | Toʻlov vaqtida kelmadi, bron muddati oʻtdi | Оплата не поступила вовремя, бронь истекла | Payment did not arrive in time, so the booking expired |
| `booking.ended.at` | {{date}}, {{time}} | {{date}}, {{time}} | {{date}}, {{time}} |
| `booking.ended.bookAgain` | Yangi bron qilish | Забронировать снова | Book again |
| `booking.ended.otherPitch` | Boshqa maydon topish | Найти другое поле | Find another pitch |
| `booking.ended.support` | Savolingiz bormi? Yordam xizmatiga yozing | Есть вопросы? Напишите в поддержку | Any questions? Write to support |
| `booking.refund.title` | Pulni qaytarish | Возврат денег | Refund |
| `booking.refund.refunded` | Qaytarildi | Возвращено | Refunded |
| `booking.refund.refundedText` | Toʻlov qilingan kartangizga qaytarildi. | Деньги возвращены на карту, с которой вы платили. | The money has gone back to the card you paid with. |
| `booking.refund.inProgress` | Jarayonda | В процессе | In progress |
| `booking.refund.inProgressText` | Toʻlov qilingan kartangizga avtomatik qaytariladi. | Деньги автоматически вернутся на карту, с которой вы платили. | The money will go back to the card you paid with automatically. |
| `booking.refund.failed` | Kechikmoqda | Задерживается | Delayed |
| `booking.refund.failedText` | Qaytarishda muammo chiqdi. Biz uni hal qilamiz — savolingiz boʻlsa, yordam xizmatiga yozing. | При возврате возникла проблема. Мы её решим — если есть вопросы, напишите в поддержку. | Something went wrong with the refund. We will sort it out — if you have questions, write to support. |
| `booking.refund.method` | Qaytarish usuli | Способ возврата | Refund method |
| `booking.refund.card` | Bank kartasi | Банковская карта | Bank card |
| `booking.refund.none` | Bu bron uchun toʻlov qaytarilmadi. | По этой брони деньги не возвращались. | Nothing was refunded for this booking. |
| `home.challengePays` | Jamoangiz toʻlaydi | Ваша команда платит | Your team pays |
| `home.challengeFrom` | {{amount}} dan | от {{amount}} | from {{amount}} |
| `home.challengeView` | Koʻrish | Смотреть | View |
| `team.menu` | Jamoa sozlamalari | Настройки команды | Team settings |
| `team.you` | siz | вы | you |
| `team.stats.members` | Aʼzolar | Участники | Members |
| `team.find.title` | Raqib topish | Найти соперника | Find an opponent |
| `team.find.announce` | Oʻyin eʼlon qilish | Объявить игру | Announce a game |
| `team.find.announceText` | Maydon va vaqtni tanlang — raqib jamoa sizni topadi | Выберите поле и время — команда-соперник найдёт вас | Pick a pitch and a time — an opposing team will find you |
| `team.find.accept` | Chaqiriqni qabul qilish | Принять вызов | Take a challenge |
| `team.find.waiting` | Raqib izlayotganlar: {{count}} | Ищут соперника: {{count}} | Looking for an opponent: {{count}} |
| `team.find.none` | Hozircha chaqiriq yoʻq | Пока вызовов нет | No challenges yet |
| `team.find.hint` | Maydon va vaqtni tanlang, soʻng «Raqib jamoa qidiraman»ni bosing | Выберите поле и время, затем нажмите «Найду команду-соперника» | Pick a pitch and a time, then tap “Find an opposing team” |
| `team.inviteRow.solo` | Hozircha jamoada faqat siz — doʻstlaringizni chaqiring | Пока в команде только вы — позовите друзей | For now it’s just you — invite your friends |
| `team.empty.how` | Qanday ishlaydi? | Как это работает? | How does it work? |
| `team.empty.step1` | Jamoa tuzing va doʻstlaringizni havola orqali taklif qiling | Создайте команду и пригласите друзей по ссылке | Create a team and invite your friends with a link |
| `team.empty.step2` | Maydon va vaqtni tanlab raqib izlang yoki tayyor chaqiriqni qabul qiling | Выберите поле и время, чтобы найти соперника, или примите готовый вызов | Pick a pitch and a time to find an opponent, or take a challenge that’s already open |
| `team.empty.step3` | Maydon narxini ikki jamoa boʻlishadi | Стоимость поля команды делят между собой | The two teams share the pitch price |
| `team.empty.join` | Doʻstingiz jamoasiga qoʻshilmoqchimisiz? Sardordan taklif havolasini soʻrang. | Хотите вступить в команду друга? Попросите у капитана ссылку-приглашение. | Want to join a friend’s team? Ask the captain for the invite link. |
| `team.createNext` | Keyin doʻstlaringizni havola orqali chaqirasiz. | Затем позовёте друзей по ссылке. | Then you’ll invite your friends with a link. |
| `owner.wizard.intro.title` | Maydoningizni MiniPolyaʼga qoʻshing | Добавьте своё поле в MiniPolya | Add your pitch to MiniPolya |
| `owner.wizard.intro.text` | Oʻyinchilar maydoningizni topadi, boʻsh soatlarni koʻradi va oldindan toʻlab band qiladi. | Игроки найдут ваше поле, увидят свободные часы и забронируют с предоплатой. | Players find your pitch, see the free hours and book them paid in advance. |
| `owner.wizard.intro.restored` | Oldingi safar kiritganlaringiz saqlangan. Rasmlarni qayta tanlashingiz kerak boʻladi. | Введённое в прошлый раз сохранено. Фотографии нужно будет выбрать заново. | What you entered last time is saved. You will need to pick the photos again. |
| `owner.wizard.intro.needTitle` | Tayyorlab qoʻying | Подготовьте | Have these ready |
| `owner.wizard.intro.needPlace` | Maydon joyi va manzili | Место и адрес поля | Where the pitch is and its address |
| `owner.wizard.intro.needPhotos` | Kamida 3 ta rasm | Не меньше 3 фотографий | At least 3 photos |
| `owner.wizard.intro.needHours` | Ish vaqti va 1 soatlik narx | Часы работы и цену за час | Opening hours and the price per hour |
| `owner.wizard.intro.duration` | Taxminan 5 daqiqa. Kiritganlaringiz shu telefonda saqlanib boradi. | Примерно 5 минут. Введённое сохраняется на этом телефоне. | About 5 minutes. What you type is kept on this phone as you go. |
| `owner.wizard.intro.afterTitle` | Yuborganingizdan keyin | После отправки | After you send it |
| `owner.wizard.intro.afterCheck` | Arizani tekshiramiz | Проверим заявку | We check the application |
| `owner.wizard.intro.start` | Boshlash | Начать | Start |
| `owner.wizard.intro.resume` | Davom ettirish | Продолжить | Continue |
| `owner.wizard.intro.startOver` | Qaytadan boshlash | Начать заново | Start over |
| `owner.wizard.phoneHint` | Administrator va oʻyinchilar shu raqamga qoʻngʻiroq qiladi | По этому номеру позвонят администратор и игроки | The administrator and players will call this number |
| `owner.wizard.photoTips` | Yaxshi rasm: kunduzi, telefonni yotqizib, butun maydon koʻrinadigan qilib oling. Birinchi rasm muqova boʻladi, oʻyinchilar uni birinchi koʻradi. | Хорошее фото: днём, горизонтально, чтобы было видно всё поле. Первое фото станет обложкой — его игроки видят первым. | A good photo: in daylight, phone held sideways, the whole pitch in view. The first photo is the cover — players see it first. |
| `owner.wizard.leaveTitle` | Chiqib ketasizmi? | Выйти? | Leave? |
| `owner.wizard.leaveText` | Yozganlaringiz shu telefonda saqlanadi, lekin tanlangan rasmlarni qayta tanlashingiz kerak boʻladi. | Введённое сохранится на этом телефоне, но выбранные фотографии придётся выбрать заново. | What you typed stays on this phone, but you will need to pick the photos again. |
| `owner.wizard.playerPriceNote` | Oʻyinchilar maydon narxini aynan shunday koʻradi. Platforma xizmat haqi oʻyinchidan alohida olinadi, sizning daromadingizdan emas. Karta orqali toʻlovda bank komissiyasi sizga tushadigan summadan ushlanadi. | Игроки видят цену поля именно такой. Сервисный сбор платформы берётся с игрока отдельно, а не из вашего дохода. При оплате картой банковская комиссия удерживается из суммы, которая приходит вам. | Players see the pitch price exactly as you set it. The platform’s service fee is charged to the player separately, not taken from your income. For card payments the bank fee is deducted from the amount you receive. |
| `owner.wizard.stepCall` | Administrator sizga qoʻngʻiroq qiladi | Администратор вам позвонит | The administrator calls you |
| `owner.wizard.stepContract` | Shartnoma tuzamiz | Заключаем договор | We sign a contract |
| `owner.field.roof` | Usti | Крыша | Roof |
| `owner.field.roofOpen` | Usti ochiq | Открытое | Open-air |
| `owner.field.roofCovered` | Usti yopiq | Крытое | Covered |
| `welcome.title` | Xush kelibsiz! | Добро пожаловать! | Welcome! |
| `welcome.text` | Toshkentdagi mini-maydonlarni bir necha bosishda bron qiling. | Бронируйте мини-поля Ташкента в пару касаний. | Book mini pitches in Tashkent in a few taps. |
| `welcome.bookTitle` | Maydon toping va bron qiling | Найдите поле и забронируйте | Find a pitch and book it |
| `welcome.bookText` | Boʻsh soatlarni koʻring, kartangiz bilan toʻlang. | Смотрите свободные часы и платите картой. | See the free hours and pay by card. |
| `welcome.teamTitle` | Jamoa bilan oʻynang | Играйте командой | Play as a team |
| `welcome.teamText` | Jamoa tuzing, raqib toping, maydon narxini boʻlishing. | Соберите команду, найдите соперника, разделите стоимость поля. | Build a team, find an opponent, split the pitch price. |
| `welcome.payTitle` | Xotirjam toʻlov | Спокойная оплата | Worry-free payment |
| `welcome.payText` | Vaqtida bekor qilsangiz, pulingiz qaytariladi. | Отмените вовремя — деньги вернутся. | Cancel in time and your money comes back. |
| `welcome.language` | Ilova tili | Язык приложения | App language |
| `welcome.start` | Boshlash | Начать | Get started |
| `team.captainYou` | Siz — jamoa sardori | Вы — капитан команды | You’re the team captain |
| `team.heroGames` | {{count}} ta oʻyin oʻynagan | Сыграно игр: {{count}} | {{count}} games played |
| `team.heroNoGames` | Birinchi oʻyin hali oldinda | Первая игра ещё впереди | The first game is still ahead |
| `team.leaderCreatesGames` | Oʻyinlarni sardor {{name}} eʼlon qiladi. Oʻynamoqchi boʻlsangiz, unga ayting. | Игры объявляет капитан {{name}}. Хотите сыграть — скажите ему. | Games are announced by the captain, {{name}}. Want to play? Let them know. |
| `team.leaderAccepts` | Eʼlonni faqat jamoa sardori qabul qila oladi. | Принять объявление может только капитан команды. | Only the team captain can accept an announcement. |
| `team.challengesEmpty` | Hozircha raqib qidirayotgan jamoa yoʻq. | Сейчас никто не ищет соперника. | No team is looking for an opponent right now. |
| `team.challengesEmptyLevel` | «{{level}}» darajasida hozircha eʼlon yoʻq. | Объявлений уровня «{{level}}» пока нет. | No announcements at {{level}} level yet. |
| `team.challengesShowAll` | Barcha darajalarni koʻrish | Показать все уровни | Show all levels |
| `team.find.announceText` | Maydon va vaqtni tanlang, narxni raqib bilan teng boʻlishasiz | Выберите поле и время — стоимость разделите с соперником поровну | Pick a pitch and a time — you split the price with your opponent |
| `team.find.accept` | Eʼlonlardan tanlash | Выбрать из объявлений | Pick an announcement |
| `team.find.waiting` | {{count}} ta jamoa raqib kutmoqda | Ждут соперника: {{count}} | {{count}} teams waiting for an opponent |
| `team.find.none` | Hozircha yoʻq — birinchi boʻlib eʼlon qiling | Пока нет — объявите игру первыми | None yet — be the first to announce |
| `team.empty.step2` | Maydon va vaqtni tanlab oʻyin eʼlon qiling yoki boshqa jamoa eʼlonini qabul qiling | Объявите игру, выбрав поле и время, или примите объявление другой команды | Announce a game by picking a pitch and a time, or accept another team’s announcement |
| `team.levelBanner.title` | Jamoangiz darajasini belgilang | Укажите уровень команды | Set your team’s level |
| `team.levelBanner.text` | Teng kuchli raqiblar eʼloningizni tezroq topadi. | Соперники вашего уровня быстрее найдут ваше объявление. | Opponents of your level will find your announcement sooner. |
| `team.levelConfirm.text` | Kuchlar teng boʻlmasligi mumkin. Qabul qilsangiz, oʻyin baribir oʻtkaziladi. | Силы могут оказаться неравными. Если примете, игра всё равно состоится. | The sides may not be evenly matched. If you accept, the game still goes ahead. |
| `team.deleteText` | «{{name}}» jamoasi va aʼzolar roʻyxati butunlay oʻchiriladi. Buni qaytarib boʻlmaydi. | Команда «{{name}}» и её состав будут удалены навсегда. Это нельзя отменить. | “{{name}}” and its member list will be deleted for good. This can’t be undone. |
| `team.holdExplain` | Raqib topilguncha pul kartangizda vaqtincha bloklanadi, yechilmaydi. Raqib qoʻshilsa yechiladi, topilmasa toʻliq qaytariladi. | Пока соперник не найден, деньги временно заблокированы на карте и не списываются. Присоединится соперник — спишутся, не найдётся — вернутся полностью. | Until an opponent is found, the money is only blocked on your card, not charged. It is charged when an opponent joins and released in full if none is found. |
| `team.solo.title` | Jamoangizni toʻldiring | Соберите команду | Fill your team |
| `team.solo.text` | Hozircha jamoada faqat siz. Havolani yuboring — doʻstlaringiz bir bosishda qoʻshiladi. | Пока в команде только вы. Отправьте ссылку — друзья присоединятся в одно касание. | For now it’s just you. Send the link — your friends join in one tap. |
| `team.solo.action` | Doʻstlarni taklif qilish | Пригласить друзей | Invite friends |
| `opponent.rules` | Raqib topilguncha pul kartangizda vaqtincha bloklanadi, maydon esa hali band qilinmaydi. Raqib qoʻshilsa, pul yechiladi va maydon band boʻladi. Topilmasa, pul toʻliq qaytariladi. | Пока соперник не найден, деньги временно заблокированы на карте, а поле ещё не бронируется. Присоединится соперник — деньги спишутся и поле забронируется. Не найдётся — деньги вернутся полностью. | Until an opponent is found, the money is blocked on your card and the pitch is not booked yet. When an opponent joins, the money is charged and the pitch is booked. If none is found, you get everything back. |
| `accept.goneTitle` | Bu eʼlon endi mavjud emas | Это объявление больше недоступно | This announcement is no longer available |
| `accept.goneText` | Boshqa jamoa qabul qilgan yoki eʼlon bekor qilingan. | Его уже приняла другая команда или его отменили. | Another team accepted it or it was cancelled. |
| `team.roster` | Tarkib | Состав | Squad |
| `team.ready.title` | Jamoani oʻyinga tayyorlang | Подготовьте команду к игре | Get your team ready to play |
| `team.ready.text` | Uch qadam — va jamoangiz maydonga chiqadi. | Три шага — и ваша команда выходит на поле. | Three steps and your team is on the pitch. |
| `team.ready.progress` | {{done}}/{{total}} | {{done}}/{{total}} | {{done}}/{{total}} |
| `team.ready.done` | bajarildi | готово | done |
| `team.ready.invite.title` | Doʻstlarni taklif qiling | Пригласите друзей | Invite your friends |
| `team.ready.invite.text` | Havolani yuboring — ular bir bosishda qoʻshiladi. | Отправьте ссылку — они вступят в одно касание. | Send the link — they join with one tap. |
| `team.ready.invite.action` | Taklif qilish | Пригласить | Invite |
| `team.ready.level.title` | Darajani belgilang | Укажите уровень | Set your level |
| `team.ready.level.text` | Teng kuchli raqiblar sizni tezroq topadi. | Равные по силе соперники найдут вас быстрее. | Teams of your strength will find you faster. |
| `team.ready.level.action` | Darajani tanlash | Выбрать уровень | Choose level |
| `team.ready.match.title` | Raqib toping | Найдите соперника | Find an opponent |
| `team.ready.match.text` | Maydon va vaqtni tanlab oʻyin eʼlon qiling yoki pastdagi eʼlonlardan birini qabul qiling. | Выберите поле и время и объявите игру или примите одно из объявлений ниже. | Pick a pitch and a time and announce a game, or accept one of the announcements below. |
| `team.ready.match.action` | Oʻyin eʼlon qilish | Объявить игру | Announce a game |
| `team.inviteCard.title` | Oʻyinchi qoʻshish | Добавить игрока | Add a player |
| `team.leaderCreatesGames` | Hozircha rejalashtirilgan oʻyin yoʻq. Oʻyinni sardor {{name}} eʼlon qiladi — eʼlon qilinsa, shu yerda koʻrinadi. | Запланированных игр пока нет. Игру объявляет капитан {{name}} — когда объявит, она появится здесь. | No game planned yet. Captain {{name}} announces games — once they do, it shows up here. |

## Phone from Telegram (2026-12-05)

The phone flow (`src/miniapp/phone/`): asked only before a booking, a team game or owner registration, and from Profil → Telefon raqam. Removed: `phoneBanner.*`, `phonePage.*`, `errors.phoneTaken`, `profile.phoneHint`, `profile.phoneRequired`, `profile.phoneInvalid`. `profile.notFromTelegram` no longer mentions the phone. Uzbek from the brief where it gave the text, otherwise written for this change.

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `phone.introTitle` | Telefon raqamingiz kerak | Нужен ваш номер телефона | We need your phone number |
| `phone.introText` | Bron uchun raqamingiz kerak. Maydon egasi siz bilan bogʻlanadi. | Для бронирования нужен ваш номер. Владелец поля свяжется с вами. | Bookings need your number. The pitch owner will contact you. |
| `phone.private` | Raqamingiz boshqa oʻyinchilarga koʻrinmaydi. | Другие игроки не видят ваш номер. | Other players never see your number. |
| `phone.shareAndContinue` | Raqamni ulashish va davom etish | Поделиться номером и продолжить | Share number and continue |
| `phone.later` | Keyinroq | Позже | Later |
| `phone.verifyingTitle` | Raqam tasdiqlanmoqda… | Проверяем номер… | Confirming your number… |
| `phone.verifyingText` | Bir necha soniya kuting. | Подождите несколько секунд. | This takes a few seconds. |
| `phone.cancelledTitle` | Raqamsiz bron qilib boʻlmaydi | Без номера забронировать нельзя | You can't book without a number |
| `phone.cancelledText` | Maydon egasi oʻyin haqida siz bilan bogʻlanishi uchun kerak. Raqamingiz boshqa oʻyinchilarga koʻrinmaydi. | Он нужен, чтобы владелец поля мог связаться с вами по поводу игры. Другие игроки не видят ваш номер. | The pitch owner needs it to reach you about the game. Other players never see your number. |
| `phone.retry` | Qayta urinish | Повторить | Try again |
| `phone.shareInBot` | Botda ulashish | Поделиться в боте | Share in the bot |
| `phone.waitingTitle` | Raqam hali kelmadi | Номер ещё не пришёл | Your number hasn't arrived yet |
| `phone.stepBot` | Botga oʻting | Перейдите в бот | Go to the bot |
| `phone.stepShare` | «Raqamni ulashish» tugmasini bosing | Нажмите «Поделиться номером» | Tap «Share my number» |
| `phone.stepReturn` | Ilovaga qayting | Вернитесь в приложение | Come back to the app |
| `phone.blockedHint` | Botni bloklagan boʻlsangiz, avval uni blokdan chiqaring. | Если вы заблокировали бота, сначала разблокируйте его. | If you blocked the bot, unblock it first. |
| `phone.toBot` | Botga oʻtish | Перейти в бот | Go to the bot |
| `phone.check` | Tekshirish | Проверить | Check |
| `phone.offlineTitle` | Internet aloqasi yoʻq | Нет подключения к интернету | No internet connection |
| `phone.offlineText` | Aloqani tekshirib, qayta urinib koʻring. | Проверьте подключение и попробуйте ещё раз. | Check your connection and try again. |
| `phone.inUseTitle` | Bu raqam boshqa hisobga ulangan | Этот номер привязан к другому аккаунту | This number is linked to another account |
| `phone.inUseText` | Bu raqam bilan boshqa hisob ochilgan. Yordam xizmatiga yozing. | С этим номером уже открыт другой аккаунт. Напишите в поддержку. | Another account already uses this number. Please contact support. |
| `phone.inUseSupport` | Yordam: {{support}} | Поддержка: {{support}} | Support: {{support}} |
| `phone.writeSupport` | Yordamga yozish | Написать в поддержку | Contact support |
| `phone.close` | Yopish | Закрыть | Close |
| `phone.updated` | Raqam yangilandi | Номер обновлён | Number updated |
| `phone.checkoutNote` | Bron uchun raqamingiz kerak. Maydon egasi siz bilan bogʻlanadi. | Для бронирования нужен ваш номер. Владелец поля свяжется с вами. | Bookings need your number. The pitch owner will contact you. |
| `phone.verified` | Telegram orqali tasdiqlangan | Подтверждён через Telegram | Confirmed through Telegram |
| `phone.notVerified` | Tasdiqlanmagan — qayta ulashing | Не подтверждён — поделитесь ещё раз | Not confirmed — share it again |
| `phone.none` | Raqam ulanmagan | Номер не привязан | No number linked |
| `phone.pageText` | Raqam faqat Telegram orqali ulanadi, qoʻlda kiritilmaydi. Uni bron qilgan maydon egasi koʻradi, boshqa oʻyinchilar koʻrmaydi. | Номер привязывается только через Telegram, вручную его не ввести. Его видит владелец забронированного поля, другие игроки — нет. | Your number is linked only through Telegram and can't be typed in. The owner of a pitch you book sees it; other players don't. |
| `phone.shareButton` | Raqamni ulashish | Поделиться номером | Share my number |
| `phone.updateButton` | Raqamni yangilash | Обновить номер | Update number |
| `errors.phoneInUse` | Bu raqam boshqa hisobga ulangan. | Этот номер привязан к другому аккаунту. | This number is linked to another account. |
| `errors.phoneRequired` | Davom etish uchun telefon raqamingizni ulashing. | Чтобы продолжить, поделитесь номером телефона. | Share your phone number to continue. |
| `profile.notFromTelegram` | Ism va familiya Telegramʼdan avtomatik olinmaydi — faqat siz kiritganingiz saqlanadi. | Имя и фамилия не берутся из Telegram автоматически — сохраняется только то, что вы ввели. | Your name is never taken from Telegram automatically — only what you enter is saved. |

## Name step: first name only (2026-12-05)

The first name comes from Telegram's `first_name`; "Profilingizni toʻldiring" asks only for it
when it is missing, and the last name is optional. Removed: `profile.notFromTelegram` (no
longer true), `profile.lastNameRequired`.

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `profile.firstNameSheet` | Ismingiz | Ваше имя | Your first name |
| `profile.lastNameOptional` | Familiya (ixtiyoriy) | Фамилия (необязательно) | Last name (optional) |
| `profile.nameNote` | Ism Telegramʼdan olinadi — xohlasangiz, oʻzgartiring. Familiya ixtiyoriy: boʻsh qolsa, faqat ismingiz koʻrinadi. | Имя берётся из Telegram — при желании измените его. Фамилия необязательна: если её нет, видно только имя. | Your first name comes from Telegram — change it if you like. The last name is optional: without one, only your first name is shown. |

## Team invite links (2026-12-05)

The invite sheet (share, copy, QR, renew with a confirm, members may share), the join screen
and its errors, and the leader's notification. Uzbek from the brief where it gave the text.
Removed: `team.join.later` (`team.inviteCard.*` stays: the redesigned Jamoam uses it for the invite row under the members). The bot's own texts (`team.invite`,
`team.invite_invalid`, `team.joined`, `button.join_team`) are in the backend's
`bot_{uz,ru,en}.properties`.

| Key | uz | ru (to review) | en (to review) |
|---|---|---|---|
| `team.invite` | Doʻstlarni taklif qilish | Пригласить друзей | Invite friends |
| `team.inviteSheet.title` | Doʻstlarni taklif qilish | Пригласить друзей | Invite friends |
| `team.inviteSheet.text` | Havolani yuboring — doʻstlaringiz bir bosishda jamoaga qoʻshiladi. | Отправьте ссылку — друзья вступят в команду одним нажатием. | Send the link — your friends join the team in one tap. |
| `team.inviteSheet.share` | Telegramda ulashish | Поделиться в Telegram | Share in Telegram |
| `team.inviteSheet.shareText` | ⚽ «{{team}}» jamoasiga qoʻshiling! MiniPolyaʼda birga oʻynaymiz. | ⚽ Вступай в команду «{{team}}»! Играем вместе в MiniPolya. | ⚽ Join the team «{{team}}»! Let’s play together on MiniPolya. |
| `team.inviteSheet.copy` | Havolani nusxalash | Скопировать ссылку | Copy link |
| `team.inviteSheet.copied` | Nusxalandi | Скопировано | Copied |
| `team.inviteSheet.showQr` | QR kodni koʻrsatish | Показать QR-код | Show QR code |
| `team.inviteSheet.qrLabel` | «{{team}}» jamoasiga taklif QR kodi | QR-код приглашения в команду «{{team}}» | QR code inviting to the team «{{team}}» |
| `team.inviteSheet.qrHint` | Doʻstingiz telefon kamerasi bilan skanerlasin. | Пусть друг отсканирует его камерой телефона. | Let your friend scan it with their phone camera. |
| `team.inviteSheet.renew` | Havolani yangilash | Обновить ссылку | Renew link |
| `team.inviteSheet.renewTitle` | Havolani yangilaysizmi? | Обновить ссылку? | Renew the link? |
| `team.inviteSheet.renewText` | Eski havola ishlamay qoladi — uni olganlar u orqali qoʻshila olmaydi. | Старая ссылка перестанет работать — по ней больше нельзя будет вступить. | The old link will stop working — nobody can join with it any more. |
| `team.inviteSheet.renewConfirm` | Ha, yangilash | Да, обновить | Yes, renew |
| `team.inviteSheet.renewCancel` | Bekor qilish | Отмена | Cancel |
| `team.inviteSheet.renewed` | Yangi havola tayyor. Eskisi endi ishlamaydi. | Новая ссылка готова. Старая больше не работает. | The new link is ready. The old one no longer works. |
| `team.inviteSheet.membersCanInvite` | Aʼzolar ham taklif qila oladi | Участники тоже могут приглашать | Members can invite too |
| `team.join.cancel` | Bekor qilish | Отмена | Cancel |
| `team.join.joinedTitle` | Siz «{{team}}» jamoasidasiz | Вы в команде «{{team}}» | You are in «{{team}}» |
| `team.join.joinedText` | Jamoa oʻyinlari va chati endi sizga ochiq. | Теперь вам открыты игры и чат команды. | The team’s games and chat are now open to you. |
| `team.join.memberTitle` | Siz allaqachon bu jamoadasiz | Вы уже в этой команде | You are already in this team |
| `team.join.toTeam` | Jamoani ochish | Открыть команду | Open the team |
| `team.join.invalidTitle` | Bu havola endi ishlamaydi | Эта ссылка больше не работает | This link no longer works |
| `team.join.invalidText` | Jamoa sardoridan yangisini soʻrang. | Попросите у капитана команды новую. | Ask the team captain for a new one. |
| `team.join.home` | Bosh sahifa | На главную | Home |
| `team.join.tooManyTitle` | Juda koʻp urinish | Слишком много попыток | Too many attempts |
| `team.join.tooManyText` | Bir daqiqadan soʻng qayta urinib koʻring. | Попробуйте ещё раз через минуту. | Please try again in a minute. |
| `team.join.offlineTitle` | Internet aloqasi yoʻq | Нет подключения к интернету | No internet connection |
| `team.join.offlineText` | Aloqani tekshirib, qayta urinib koʻring. | Проверьте подключение и попробуйте ещё раз. | Check your connection and try again. |
| `notifications.types.team_member_joined` | Jamoangizga yangi aʼzo qoʻshildi | В вашу команду вступил новый игрок | A new player joined your team |
| `team.stats.label` | Jamoa koʻrsatkichlari | Показатели команды | Team stats |
| `team.stats.games` | Oʻyin | Игры | Games |
| `team.stats.members` | Aʼzo | Игроки | Players |
| `profile.ownerCard.noneTitle` | Maydoningiz bormi? | У вас есть поле? | Own a pitch? |
| `profile.ownerCard.noneText` | MiniPolyaʼga joylang va koʻproq mijozlar toping. | Разместите его в MiniPolya и находите больше клиентов. | List it on MiniPolya and find more customers. |
| `profile.ownerCard.enter` | Boshqaruvga oʻtish | Перейти к управлению | Open management |
| `profile.ownerCard.count` | {{count}} ta maydon | Полей: {{count}} | {{count}} pitches |
| `profile.ownerCard.someBlocked` | {{count}} tasi bloklangan | Заблокировано: {{count}} | {{count}} blocked |
| `profile.avatar.change` | Profil rasmini oʻzgartirish | Изменить фото профиля | Change profile picture |
| `profile.avatar.title` | Profil rasmi | Фото профиля | Profile picture |
| `profile.avatar.subtitle` | Oʻzingizga yoqqanini tanlang | Выберите то, что вам нравится | Pick the one you like |
| `profile.avatar.option` | {{number}}-rasm | Картинка {{number}} | Picture {{number}} |
| `profile.avatar.useTelegram` | Telegram rasmini qaytarish | Вернуть фото из Telegram | Use my Telegram photo |
| `profile.avatar.remove` | Rasmni olib tashlash | Убрать картинку | Remove picture |
| `profile.avatar.saved` | Profil rasmi saqlandi | Фото профиля сохранено | Profile picture saved |
| `profile.avatar.telegramBack` | Telegram rasmi qaytarildi | Фото из Telegram возвращено | Telegram photo is back |
| `profile.avatar.removed` | Rasm olib tashlandi | Картинка убрана | Picture removed |
| `team.noTeam.title` | Jamoangizni tuzing | Соберите команду | Build your team |
| `team.noTeam.text` | Doʻstlarni yigʻing, raqib toping, narxni teng boʻling. | Зовите друзей, находите соперников, делите стоимость поровну. | Gather friends, find opponents, split the price evenly. |
| `team.noTeam.create` | Jamoa tuzish | Создать команду | Create a team |
| `team.noTeam.how` | Qanday ishlaydi | Как это работает | How it works |
| `team.noTeam.step1` | Jamoa tuzing | Создайте команду | Create a team |
| `team.noTeam.step2` | Raqib toping | Найдите соперника | Find an opponent |
| `team.noTeam.step3` | Narxni boʻlishing | Разделите стоимость | Split the price |
| `team.noTeam.join` | Taklif havolasi bormi? Uni oching — qoʻshilasiz. | Есть ссылка-приглашение? Откройте её — и вы в команде. | Got an invite link? Open it to join. |
| `team.prep.title` | Tayyorgarlik | Подготовка | Getting ready |
| `team.prep.progress` | {{total}} qadamdan {{done}} tasi bajarildi | Выполнено {{done}} из {{total}} | {{done}} of {{total}} done |
| `team.prep.created` | Jamoa tuzildi | Команда создана | Team created |
| `team.prep.invite` | Doʻstlarni taklif qiling | Пригласите друзей | Invite your friends |
| `team.prep.inviteAction` | Taklif | Пригласить | Invite |
| `team.prep.level` | Darajani belgilang | Укажите уровень | Set the level |
| `team.prep.levelAction` | Tanlash | Выбрать | Choose |
| `team.prep.done` | bajarildi | выполнено | done |
| `team.captainYou` | Siz — sardor | Вы — капитан | You’re the captain |
| `team.rosterAll` | Hammasi | Все | See all |
| `team.addPlayer` | Oʻyinchi qoʻshish | Добавить игрока | Add a player |
| `team.squadProgress` | {{n}}/{{goal}} oʻyinchi | Игроки: {{n}}/{{goal}} | Players: {{n}}/{{goal}} |
| `team.squadCount` | {{n}} oʻyinchi | Игроков: {{n}} | Players: {{n}} |
| `team.leaderCreatesGames` | Hozircha oʻyin yoʻq. Uni sardor {{name}} eʼlon qiladi. | Игр пока нет. Её объявит капитан {{name}}. | No game yet. Captain {{name}} will announce one. |
| `team.stats.games` | oʻyin | игры | games |
| `team.stats.members` | aʼzo | игроки | players |
| `team.find.board` | Eʼlonlar | Объявления | Announcements |
| `team.find.boardCount` | {{count}} ta eʼlon | Объявлений: {{count}} | {{count}} announcements |
| `team.nextGame.confirmed` | Tasdiqlangan | Подтверждена | Confirmed |

## Stadium page: one address card, directions (2026-12-09)

`stadium.openYandex` and `stadium.openGoogle` are gone (the three map buttons became one card).
`metro`, `distanceKm`, `distanceM`, `fieldSizeRow` and `fieldSize` show only once R47 / R46 ship.

| Key | uz | ru | en |
|---|---|---|---|
| `common.cancel` | Bekor qilish | Отмена | Cancel |
| `directions.title` | Yoʻnalish olish | Проложить маршрут | Get directions |
| `directions.via` | {{app}} orqali | Через {{app}} | Via {{app}} |
| `directions.change` | oʻzgartirish | изменить | change |
| `directions.changeLabel` | Yoʻnalish ilovasini oʻzgartirish | Выбрать другое приложение для маршрута | Choose another app for directions |
| `directions.taxi` | Maydongacha taksi | Такси до поля | Taxi to the pitch |
| `directions.app.yandex` | Yandex Maps | Яндекс Карты | Yandex Maps |
| `directions.app.google` | Google Maps | Google Карты | Google Maps |
| `directions.app.yandexGo` | Yandex Go | Яндекс Go | Yandex Go |
| `stadium.metro` | {{name}} · {{distance}} | {{name}} · {{distance}} | {{name}} · {{distance}} |
| `stadium.distanceKm` | {{value}} km | {{value}} км | {{value}} km |
| `stadium.distanceM` | {{value}} m | {{value}} м | {{value}} m |
| `stadium.fieldSizeRow` | Maydon oʻlchami | Размер поля | Pitch size |
| `stadium.fieldSize` | {{length}} × {{width}} m | {{length}} × {{width}} м | {{length}} × {{width}} m |

## Checkout and "Broningiz tasdiqlandi": clearer terms, directions, invite (2026-12-10)

Removed: `checkout.recommended` ("Tavsiya etiladi").

| Key | uz | ru | en |
|---|---|---|---|
| `checkout.serviceFeeAbout` | Xizmat haqi nima? | Что такое сервисный сбор? | What is the service fee? |
| `checkout.serviceFeeInfo` | Xizmat haqi MiniPolya platformasi uchun: onlayn bron, xavfsiz karta orqali toʻlov va qoʻllab-quvvatlash. | Сервисный сбор идёт платформе MiniPolya: онлайн-бронирование, безопасная оплата картой и поддержка. | The service fee goes to the MiniPolya platform: online booking, secure card payment and support. |
| `checkout.freeCancelUntil` | {{date}}, {{time}} gacha bepul bekor qilish mumkin | Бесплатная отмена до {{date}}, {{time}} | Free cancellation until {{date}}, {{time}} |
| `checkout.noRefundWarning` | Bekor qilish muddati oʻtgan: bu bron bekor qilinsa, toʻlov qaytarilmaydi. | Срок бесплатной отмены прошёл: при отмене этой брони оплата не возвращается. | The free cancellation period has passed: if this booking is cancelled, the payment is not refunded. |
| `booked.directions` | Yoʻnalish | Маршрут | Directions |
| `booked.invite` | Doʻstlarni taklif qilish | Пригласить друзей | Invite friends |
| `booked.shareText` | Futbol: {{stadium}}, {{when}}. Qoʻshiling! ⚽ | Футбол: {{stadium}}, {{when}}. Присоединяйтесь! ⚽ | Football: {{stadium}}, {{when}}. Join us! ⚽ |
| `booked.reminder` | Oʻyindan 2 soat oldin Telegramʼda eslatamiz | Напомним в Telegram за 2 часа до игры | We will remind you in Telegram 2 hours before the game |
| `booked.terms` | Bekor qilish shartlari | Условия отмены | Cancellation terms |

## "Broningiz tasdiqlandi": photo, date and time, payment details, next step, calendar (2026-12-10)

| Key | uz | ru | en |
|---|---|---|---|
| `booked.dateLabel` | Sana | Дата | Date |
| `booked.timeLabel` | Vaqt | Время | Time |
| `booked.paymentTitle` | Toʻlov tafsilotlari | Детали оплаты | Payment details |
| `booked.totalRow` | Umumiy summa | Общая сумма | Total |
| `booked.progress` | Toʻlov holati | Статус оплаты | Payment status |
| `booked.depositPaid` | Depozit toʻlangan | Предоплата внесена | Deposit paid |
| `booked.progressValue` | {{paid}} / {{total}} | {{paid}} / {{total}} | {{paid}} / {{total}} |
| `booked.calendarTitle` | Futbol: {{stadium}} | Футбол: {{stadium}} | Football: {{stadium}} |

Removed: `booked.waiting`, `booked.timeRow` (the screen now shows the stadium's name and separate Sana / Vaqt).

### The same screen: how the rest is paid, and a list of actions (2026-12-10)

| Key | uz | ru | en |
|---|---|---|---|
| `booked.subtitle` | Maydon siz uchun band qilindi. Endi jamoangizni yigʻing! | Поле забронировано за вами. Теперь соберите команду! | The pitch is yours. Now get your team together! |
| `booked.methodTitle` | Qolgan toʻlov usulini tanlang | Выберите способ оплаты остатка | Choose how to pay the rest |
| `booked.methodApp` | Ilova orqali toʻlash | Оплатить в приложении | Pay in the app |
| `booked.methodAppSub` | Saqlangan Uzcard yoki Humo karta bilan | Сохранённой картой Uzcard или Humo | With a saved Uzcard or Humo card |
| `booked.methodCash` | Stadionda naqd toʻlash | Наличными на стадионе | Pay cash at the stadium |
| `booked.methodCashSub` | Oʻyinga kelganda stadion egasiga | Владельцу стадиона, когда придёте на игру | To the stadium owner when you arrive |
| `booked.payRestNow` | Qolganini hozir toʻlash | Оплатить остаток сейчас | Pay the rest now |
| `booked.chooseCash` | Naqd toʻlayman | Оплачу наличными | I'll pay cash |
| `booked.methodLabel` | Toʻlov usuli | Способ оплаты | Payment method |
| `booked.cashChosen` | Stadionda naqd | Наличными на стадионе | Cash at the stadium |
| `booked.cashChosenSub` | Oʻyin kuni stadion egasiga {{amount}} toʻlaysiz | В день игры вы платите владельцу стадиона {{amount}} | You pay the stadium owner {{amount}} on game day |
| `booked.cashWaiting` | Kutilmoqda | Ожидается | Pending |
| `booked.cashHint` | Stadion egasi pulni olganini belgilagach, toʻlov tasdiqlanadi. | Оплата подтвердится, когда владелец стадиона отметит, что получил деньги. | The payment is confirmed once the stadium owner marks the money as received. |
| `booked.change` | Oʻzgartirish | Изменить | Change |
| `booked.calendarAdd` | Kalendarga qoʻshish | Добавить в календарь | Add to calendar |
| `booked.contact` | Stadion bilan bogʻlanish | Связаться со стадионом | Contact the stadium |

Removed: `booked.nextTitle`, `booked.nextText`, `booked.payRest`, `booked.calendar`.

## Booking page: the same layout as "Bron tasdiqlandi" (2026-12-10)

The booking's own page now reuses the success screen's payment bar, the choice between the app and cash, the "Doʻstlarni taklif qilish | Yoʻnalish" buttons and the calendar and phone list (the `booked.*` keys above). One new key: before the game, the rest is marked as due on the day instead of "Toʻlanmagan".

| Key | uz | ru | en |
|---|---|---|---|
| `booking.dueOnGameDay` | Oʻyin kuni toʻlanadi | Оплата в день игры | Due on game day |

## "Qanday band qilasiz?": the new choice cards (2026-12-10)

The price now stands on its own under "Oʻzim band qilaman", so `choice.selfText` no longer
takes `{{price}}`.

| Key | uz | ru | en |
|---|---|---|---|
| `choice.selfText` | Maydonni oʻz jamoangiz bilan oʻynash uchun band qiling. | Забронируйте поле, чтобы играть своей командой. | Book the pitch to play with your own team. |
| `choice.opponent` | Raqib jamoa topaman | Найду команду-соперника | Find an opposing team |
| `choice.opponentText` | Jamoangizga raqib toping. Maydon toʻlovini ikki jamoa boʻlib toʻlang. | Найдите соперника для своей команды. Оплату поля две команды делят пополам. | Find an opponent for your team. The two teams split the pitch fee. |
| `choice.note` | Bu imkoniyat faqat jamoa sardorlari uchun mavjud. | Эта возможность есть только у капитанов команд. | Only team captains can do this. |
| `choice.back` | Orqaga qaytish | Вернуться назад | Go back |
| `team.find.hint` | Maydon va vaqtni tanlang, soʻng «Raqib jamoa topaman»ni bosing | (unchanged) | (unchanged) |

## Too late to look for an opponent (2026-12-10)

| Key | uz | ru | en |
|---|---|---|---|
| `errors.opponentTooLate` | Oʻyin boshlanishiga 3 soatdan kam qoldi — endi raqib qidirib boʻlmaydi. Maydonni oʻzingiz band qilishingiz mumkin. | До игры меньше 3 часов — искать соперника уже нельзя. Поле можно забронировать самому. | The game starts in less than 3 hours — it is too late to look for an opponent. You can still book the pitch yourself. |
| `choice.opponentTooLate` | Oʻyinga 3 soatdan kam qoldi — raqib qidirib boʻlmaydi. | До игры меньше 3 часов — искать соперника уже нельзя. | Less than 3 hours to go — too late to look for an opponent. |

## No calendar entry (2026-12-10)

"Kalendarga qoʻshish" is taken off the success screen and the booking page. Removed: `booked.calendarTitle`, `booked.calendarAdd`.

## Checkout without a phone: one quiet line (2026-12-10)

The checkout keeps its pay button when the phone is missing; Telegram asks for the number when it is tapped. The green note goes.

| Key | uz | ru | en |
|---|---|---|---|
| `phone.checkoutHint` | Telegram telefon raqamingizni soʻraydi | Telegram попросит ваш номер телефона | Telegram will ask for your phone number |

Removed: `phone.checkoutNote`.

## Stadium page, slots and checkout redesign: keys not listed before (2026-12-10)

These keys came with the stadium page, slot picker and checkout redesign on this branch but were never added here.

### Stadium page and list

| Key | uz | ru | en |
|---|---|---|---|
| `stadiums.freeCount` | {{count}} ta boʻsh vaqt | Свободно: {{count}} | Free hours: {{count}} |
| `stadiums.noFreeShort` | Boʻsh vaqt yoʻq | Нет свободных | No free hours |
| `stadiums.freeTimesOn` | {{day}} boʻsh vaqtlar | {{day}}: свободное время | {{day}}: free hours |
| `stadiums.moreTimes` | +{{count}} ta | +{{count}} | +{{count}} |
| `stadiums.bookAt` | {{time}} ga band qilish | Забронировать на {{time}} | Book at {{time}} |
| `stadium.about` | Maydon haqida | О поле | About the pitch |
| `stadium.surfaceRow` | Qoplama | Покрытие | Surface |
| `stadium.formatRow` | Format | Формат | Format |
| `stadium.coveredRow` | Yopiq / Ochiq | Крытое / открытое | Covered / open |
| `stadium.coveredYes` | Yopiq maydon | Крытое поле | Covered pitch |
| `stadium.coveredNo` | Ochiq maydon | Открытое поле | Open pitch |
| `stadium.amenitiesMissing` | Mavjud emas | Нет на поле | Not available |
| `stadium.photos` | Rasmlar | Фото | Photos |
| `slots.dateTime` | Sana va vaqt | Дата и время | Date and time |
| `slots.dayPart` | Kun qismi | Время суток | Part of the day |
| `slots.part.morning` | Ertalab | Утро | Morning |
| `slots.part.day` | Kunduz | День | Afternoon |
| `slots.part.evening` | Kechqurun | Вечер | Evening |
| `slots.part.night` | Tun | Ночь | Night |
| `slots.partFree` | {{count}} boʻsh | Свободно: {{count}} | {{count}} free |
| `slots.bookAt` | Band qilish · {{time}} | Забронировать · {{time}} | Book · {{time}} |
| `slots.chosen` | {{day}}, {{time}} tanlandi | {{day}}, {{time}} — выбрано | {{day}}, {{time}} chosen |

### Checkout and Bron tasdiqlandi

| Key | uz | ru | en |
|---|---|---|---|
| `checkout.gameTime` | Oʻyin vaqti | Время игры | Game time |
| `checkout.breakdownTitle` | Toʻlov tafsilotlari | Детали оплаты | Payment details |
| `checkout.pitchRent` | Maydon ijarasi | Аренда поля | Pitch rental |
| `checkout.totalSum` | Jami summa | Итого | Total |
| `checkout.chooseMethod` | Toʻlov usulini tanlang | Выберите способ оплаты | Choose how to pay |
| `checkout.cardTitle` | Toʻlov kartasi | Карта для оплаты | Payment card |
| `checkout.cardKinds` | Uzcard yoki Humo | Uzcard или Humo | Uzcard or Humo |
| `checkout.addNewCard` | Yangi karta qoʻshish | Добавить новую карту | Add a new card |
| `checkout.payNowShort` | Hozir toʻlaysiz | Платите сейчас | You pay now |
| `checkout.laterRow` | Oʻyin kuni toʻlaysiz | Оплатите в день игры | You pay on game day |
| `checkout.selected` | Tanlangan | Выбрано | Selected |
| `checkout.fullNoteDetailed` | Hammasini hozir toʻlang. Oʻyin kuni qoʻshimcha toʻlov qolmaydi. | Оплатите всё сейчас. В день игры доплачивать не нужно. | Pay it all now. Nothing left to pay on game day. |
| `checkout.payAndBook` | {{amount}} toʻlab, bron qilish | Оплатить {{amount}} и забронировать | Pay {{amount}} and book |
| `checkout.secure` | Xavfsiz onlayn toʻlov | Безопасная онлайн-оплата | Secure online payment |
| `booked.paidRow` | Toʻlangan | Оплачено | Paid |
| `booked.remainingRow` | Qolgan toʻlov | Осталось оплатить | Left to pay |

### Card payments switched off (2026-12-13)

Shown while `GET /api/config` says `cardPaymentsEnabled: false`, and for the two 409s
`CARD_PAYMENTS_DISABLED` / `OWNER_NOT_READY`.

| Key | uz | ru | en |
|---|---|---|---|
| `errors.cardPaymentsDisabled` | Karta orqali toʻlov hozircha oʻchirilgan. Pul yechilmadi — keyinroq urinib koʻring. | Оплата картой временно отключена. Деньги не списаны — попробуйте позже. | Card payments are switched off for now. Nothing was charged — please try again later. |
| `errors.ownerNotReady` | Bu maydon hozircha karta orqali toʻlov qabul qila olmaydi. Pul yechilmadi — keyinroq urinib koʻring. | Эта площадка пока не может принимать оплату картой. Деньги не списаны — попробуйте позже. | This pitch cannot take card payments yet. Nothing was charged — please try again later. |
| `cardPaymentsOff.title` | Onlayn bron qilish tez orada ishga tushadi | Онлайн-бронирование скоро заработает | Online booking is coming soon |
| `cardPaymentsOff.contactBoth` | Hozircha maydon bilan bevosita yoki qoʻllab-quvvatlash xizmati orqali bogʻlaning. | Пока свяжитесь с площадкой напрямую или с поддержкой. | For now, contact the pitch directly or our support. |
| `cardPaymentsOff.contactStadium` | Hozircha maydon bilan bevosita bogʻlaning. | Пока свяжитесь с площадкой напрямую. | For now, contact the pitch directly. |
| `cardPaymentsOff.contactSupport` | Savollar boʻlsa, qoʻllab-quvvatlash xizmatiga yozing. | Если есть вопросы, напишите в поддержку. | If you have questions, write to our support. |
| `cardPaymentsOff.later` | Maydonlar, vaqtlar va narxlarni hozir ham koʻrishingiz mumkin. | Площадки, время и цены можно смотреть уже сейчас. | You can already browse pitches, times and prices. |
