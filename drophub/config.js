// إعدادات متجر DropHub — عدّل هنا بس، والموقع هيتحدث تلقائيًا.
// قبل الإطلاق الفعلي: بدّل رقم الواتساب، وحط المنتجات والأسعار الحقيقية
// بعد عروض أسعار مكتوبة من الموردين، وشيل علامة example من المنتجات الحقيقية.
window.DROPHUB_CONFIG = {
  // رقم واتساب الشركة بصيغة دولية من غير + أو مسافات (مثال: 2010xxxxxxxx)
  whatsappNumber: "201552316270", // placeholder — يتبدل برقم الشركة الرسمي قبل النشر
  email: "drophub.eg@gmail.com",
  // مصاريف الشحن التقديرية للعرض في رسالة الطلب — تُعتمد نهائيًا مع سياسة الشحن
  shippingFee: null, // null = تُحسب وتُؤكد مع العميل قبل الشحن
  products: [
    { id: "p1", desc: "ينظم التوابل والبرطمانات ويدور بسهولة عشان توصلي لأي حاجة بسرعة.", rating: null, reviews: 0, popularity: 90, name: "منظم مطبخ دوّار", category: "المطبخ", price: 249, img: "assets/kitchen.jpg", example: true },
    { id: "p2", desc: "أدراج شفافة ترتب المكياج والأدوات الصغيرة وتشوفي كل حاجة من غير تدوير.", rating: null, reviews: 0, popularity: 95, name: "منظم أدراج شفاف", category: "البيت والتنظيم", price: 179, img: "assets/home.jpg", example: true },
    { id: "p3", desc: "عناية يومية بسيطة في روتينك، حجم عملي للبيت والشنطة.", rating: null, reviews: 0, popularity: 70, name: "منتج عناية يومي", category: "العناية والجمال", price: 129, img: "assets/beauty.jpg", example: true },
    { id: "p4", desc: "هودي أساسي مريح للبس اليومي في كل المواسم.", rating: null, reviews: 0, popularity: 60, name: "هودي أساسي", category: "الملابس", price: 399, img: "assets/fashion.jpg", example: true },
    { id: "p5", desc: "إضاءة ملونة تغير جو الأوضة والمكتب بريموت تحكم.", rating: null, reviews: 0, popularity: 85, name: "شريط إضاءة LED", category: "الإضاءة والإلكترونيات", price: 199, img: "assets/gadgets.jpg", example: true },
    { id: "p6", desc: "سجادة تمرين منزلي خفيفة للرياضة واليوغا في البيت.", rating: null, reviews: 0, popularity: 75, name: "سجادة تمرين منزلي", category: "الرياضة واللياقة", price: 299, img: "assets/sport.jpg", example: true }
  ]
};
