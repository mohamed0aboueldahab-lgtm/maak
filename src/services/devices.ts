/**
 * جهاز التنبيه — الربط الحقيقي غير مبني في هذه النسخة.
 *
 * الشكل النهائي المقصود: يتولّد رمز اقتران قصير في التطبيق، ويُدخل في الجهاز
 * (جرس، ESP32، Home Assistant). الجهاز يرسل حدثًا إلى نقطة وصول واحدة، والتي
 * تُحوّله إلى إشعار يصل إلى التطبيق، فيمرّ من نفس مسار العرض المستخدم الآن.
 */

export type DeviceRegistration = {
  /** معرّف الجهاز بعد الاقتران. */
  deviceId: string;
  /** رمز الاقتران الذي يُعرض للمستخدم. */
  pairingCode: string;
  label: string;
  registeredAt: number;
};

export type DeviceService = {
  /** يرجع تسجيلًا محليًا مؤقتًا؛ لا يتصل بأي خادم في هذه النسخة. */
  register: (label: string) => Promise<DeviceRegistration>;
  list: () => Promise<DeviceRegistration[]>;
  remove: (deviceId: string) => Promise<void>;
};

const NOT_IMPLEMENTED = 'ربط الأجهزة غير مفعّل في هذه النسخة';

/** بديل مؤقت: يولّد رمزًا محليًا حتى يكتمل الخادم. */
export const deviceService: DeviceService = {
  async register(label: string) {
    return {
      deviceId: `local-${Date.now()}`,
      pairingCode: String(Math.floor(100000 + Math.random() * 900000)),
      label,
      registeredAt: Date.now(),
    };
  },
  async list() {
    return [];
  },
  async remove() {
    // لا يوجد خادم بعد
  },
};

export const DEVICE_SERVICE_STATUS = {
  implemented: false,
  note: NOT_IMPLEMENTED,
};
