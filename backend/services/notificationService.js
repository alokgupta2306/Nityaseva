import Notification from "../models/Notification.js";

const TEMPLATES = {
  REQUEST_NEW: {
    en: { title: "New Select Request", body: "A nearby family wants to hire you." },
    hi: { title: "नया अनुरोध", body: "पास के एक परिवार ने आपसे जुड़ने का अनुरोध भेजा है।" },
    mr: { title: "नवीन विनंती", body: "जवळच्या एका कुटुंबाने तुम्हाला निवडण्याची विनंती पाठवली आहे." },
  },
  REQUEST_RESPONDED: {
    en: { title: "Request Update", body: "Helper responded to your select request." },
    hi: { title: "अनुरोध अपडेट", body: "हेल्पर ने आपके अनुरोध पर प्रतिक्रिया दी है।" },
    mr: { title: "विनंती अपडेट", body: "हेल्परने तुमच्या विनंतीला प्रतिसाद दिला आहे." },
  },
  OFFER_SENT: {
    en: { title: "New Trial Offer", body: "A trial offer was sent in chat." },
    hi: { title: "नया ट्रायल ऑफर", body: "चैट में नया ट्रायल ऑफर भेजा गया है।" },
    mr: { title: "नवीन ट्रायल ऑफर", body: "चॅटमध्ये नवीन ट्रायल ऑफर पाठवला आहे." },
  },
  OFFER_RESPONDED: {
    en: { title: "Offer Update", body: "Your trial offer received a response." },
    hi: { title: "ऑफर अपडेट", body: "आपके ट्रायल ऑफर पर जवाब आया है।" },
    mr: { title: "ऑफर अपडेट", body: "तुमच्या ट्रायल ऑफरला प्रतिसाद मिळाला आहे." },
  },
  ENGAGEMENT_CONFIRMED: {
    en: { title: "Monthly Plan Started", body: "Your monthly arrangement is now active." },
    hi: { title: "मासिक योजना शुरू", body: "आपकी मासिक व्यवस्था अब सक्रिय है।" },
    mr: { title: "मासिक योजना सुरू", body: "तुमची मासिक सेवा आता सक्रिय झाली आहे." },
  },
  ENGAGEMENT_ENDED: {
    en: { title: "Arrangement Update", body: "An engagement status or notice has been updated." },
    hi: { title: "सेवा अपडेट", body: "सेवा की स्थिति या नोटिस अपडेट की गई है।" },
    mr: { title: "सेवा अपडेट", body: "सेवेची स्थिती किंवा नोटीस अपडेट झाली आहे." },
  },
};

export const createNotification = async ({
  io = null,
  userId,
  type,
  language = "en",
  link = "/notifications",
  customTitle = null,
  customBody = null,
}) => {
  const lang = ["en", "hi", "mr"].includes(language) ? language : "en";
  const tpl = TEMPLATES[type]?.[lang] || TEMPLATES[type]?.en || {
    title: "Notification",
    body: "You have a new update.",
  };

  const notif = await Notification.create({
    user: userId,
    type,
    title: customTitle || tpl.title,
    body: customBody || tpl.body,
    link,
    language: lang,
  });

  if (io) {
    io.to(`user:${userId.toString()}`).emit("notification:new", notif);
  }

  return notif;
};