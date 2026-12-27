/**
 * Types for the Yealink Management Cloud Service (YMCS) Open API V4X.
 *
 * Hand-written from the V4X reference's examples, not generated from a schema — Yealink publishes
 * no machine-readable spec. Every record type therefore carries an index signature: the examples
 * show the fields that matter, and the live API returns more than the examples show. Treat the
 * named fields as verified and anything else as `unknown`.
 */

/** A loosely-typed JSON object. */
export type Rec = Record<string, unknown>;

/** The three public YMCS regions. Each is its own host: `https://<region>-api.ymcs.yealink.com`. */
export type YmcsRegion = 'us' | 'eu' | 'au';

/**
 * YMCS's device-type discriminator. Sent on most device-scoped calls and filters.
 * `0` means "all" and is valid ONLY in list filters — a create or a push needs 1 or 3.
 */
export const DeviceType = {
  All: 0,
  Phone: 1,
  Room: 3,
} as const;
export type DeviceType = (typeof DeviceType)[keyof typeof DeviceType];

/** One page of a `POST /v2/.../list*` response. `total` is present only when `autoCount` was true. */
export interface YmcsPage<T> {
  skip: number;
  limit: number;
  total?: number;
  data: T[];
}

/** Options every list method accepts. */
export interface ListOptions<F = Rec> {
  /** Server-side filter object, passed verbatim as `filter`. Fields are endpoint-specific. */
  filter?: F;
  /** Stop after this many items. Omit to fetch every page. */
  limit?: number;
  /**
   * Records per request. Defaults to the endpoint's maximum (500, or 100 for `listDevices`).
   * A value above the endpoint's maximum is clamped, because the server answers 400 rather
   * than clamping it for you.
   */
  pageSize?: number;
}

export interface YmcsSite extends Rec {
  id: string;
  name: string;
  parentId?: string | null;
  level?: number;
  sequence?: number;
  description?: string;
}

export interface YmcsDevice extends Rec {
  id: string;
  mac: string;
  sn?: string;
  name?: string;
  modelId?: string;
  siteId?: string;
  programVersion?: string;
  /** `online` | `offline` | `pending` (never reported). Numeric in filters (1 / 0 / -1); a string here. */
  deviceStatus?: string;
}

/** Filter for `listDevices`. Status codes are the server's: device 1 online / 0 offline / -1 not reported; account 1 registered / 2 DND / 3 unregistered. */
export interface DeviceFilter extends Rec {
  /** Fuzzy MAC match, with or without separators. */
  mac?: string;
  modelId?: string;
  deviceStatus?: 1 | 0 | -1;
  accountStatus?: 1 | 2 | 3;
  deviceType?: DeviceType;
  siteId?: string;
}

export interface YmcsDeviceGroup extends Rec {
  id: string;
  name: string;
  deviceType?: DeviceType;
  /** The API capitalizes this field in responses. */
  Description?: string;
}

export interface YmcsSipAccount extends Rec {
  id: string;
  registerInfo?: string;
  username?: string;
  accountType?: number;
  createTime?: number;
}

export interface YmcsModel extends Rec {
  id: string;
  name: string;
}

export interface YmcsFirmware extends Rec {
  id: string;
  name?: string;
  deviceType?: DeviceType;
  /** 0 master device, 1 accessory. */
  firmwareType?: number;
  version?: string;
}

export interface YmcsAlarm extends Rec {
  id: string;
  event?: string;
  level?: number;
  mac?: string;
  model?: string;
  ip?: string;
  siteName?: string;
  status?: number;
  firstAlarmTime?: number;
}

/**
 * Filter for `listCallQuality`. Times are epoch milliseconds.
 *
 * ⚠️ Yealink's reference also lists `mac`, but the server answers 500 after about 20 seconds whenever it
 * is sent, in every MAC format (verified live 2026-12-27). Filter by site, then match `mac` on the results.
 */
export interface CallQualityFilter extends Rec {
  siteIds?: string[];
  startTime?: number;
  endTime?: number;
}

/**
 * One phone's quality report for one call, as `listCallQuality` returns it.
 *
 * ⚠️ `duration` is in SECONDS on every call checked (verified live 2026-12-27), although Yealink's
 * reference says milliseconds. `endTime - startTime` is in milliseconds and avoids the question.
 */
export interface YmcsCallQuality extends Rec {
  id: string;
  mac?: string;
  modelName?: string;
  firmwareVersion?: string;
  siteName?: string;
  username?: string;
  /** Yealink's verdict. Upper case here (`GOOD`), lower case in the detail (`good`): compare case-insensitively. */
  quality?: string;
  startTime?: number;
  endTime?: number;
  duration?: number;
}

/**
 * The full report from `getCallQuality`. `in*` fields describe audio the phone RECEIVED.
 *
 * ⚠️ `out*` fields are mostly unusable: the `out` jitter, loss, delay and listening MOS were 0 on all 143 reports
 * checked (a W70B base and two SIP-T33G phones; verified live 2026-12-27), so a 0 there is "not
 * reported", not "no loss". The exception is `outReceivePacketTotal`.
 */
export interface YmcsCallQualityDetail extends YmcsCallQuality {
  callId?: string;
  isCaller?: boolean;
  /** Milliseconds. */
  inJitterAvg?: number;
  inJitterMax?: number;
  /** A fraction: 0.0078 is 0.78%. */
  inLossRateAvg?: number;
  inLossRateMax?: number;
  /** Packets lost on the way to the phone. */
  inLossTotal?: number;
  inListenMosAvg?: number;
  inListenMosMin?: number;
  inReceivePacketTotal?: number;
  inPayloadName?: string;
  /**
   * Despite the name, this behaves as the number of packets the phone SENT: on healthy calls it matched
   * the count a phone server received from that phone to within 1%. Below `inReceivePacketTotal` by more
   * than a few percent, the phone itself sent too little audio.
   */
  outReceivePacketTotal?: number;
}

export interface YmcsOperationLog extends Rec {
  module?: string;
  operationObject?: string;
  operator?: string;
  ip?: string;
  /** Epoch milliseconds, delivered as a string. */
  createTime?: string;
  result?: string;
}

export interface YmcsRpsDevice extends Rec {
  id: string;
  mac: string;
  sn?: string;
  serverId?: string;
  serverName?: string;
  serverUrl?: string;
  ipAddress?: string | null;
  dateRegistered?: number;
  lastConnected?: number | null;
  remark?: string;
}

export interface YmcsRpsServer extends Rec {
  id: string;
  serverName: string;
  url: string;
  authName?: string;
}

/** One row of `GET /v2/dm/devices/{id}/boundAccounts`. `accountType`: 0 SIP, 1 H.323, 2 SfB. */
export interface YmcsBoundAccount extends Rec {
  accountId: string;
  /** 1-based line key. */
  lineId?: number;
  accountType?: number;
  accountServer?: string;
  registerName?: string;
  username?: string;
}

/**
 * What every bulk call answers (`delDevices`, `device/reboot`, `bindAccounts`, `rps/delDevices`, …).
 * The HTTP status is 200 even when items fail: a MAC that does not exist comes back as
 * `failureCount: 1` with an entry in `errors`, not as an error response. Check `failureCount`.
 */
export interface YmcsBulkResult extends Rec {
  total: number;
  successCount: number;
  failureCount: number;
  /** `field` names the item that failed (an id or MAC); `msg` says why. `null` or `[]` when none failed. */
  errors: Array<{ field: string; msg: string }> | null;
}

/** What config-template creates answer: the new id and nothing else. */
export interface YmcsCreated extends Rec {
  id: string;
}

/** Answer to `POST /v2/dm/deviceId`: one row per requested key that the enterprise owns. */
export interface DeviceIdLookup {
  key: string;
  deviceId: string;
}

/** `GET /v2/dm/diagnosis/{id}/status`. `url` is a time-limited download link once `status` is `success`. */
export interface YmcsDiagnosisStatus extends Rec {
  deviceId?: string;
  status?: string;
  url?: string;
}

/** The result of any diagnosis start call: poll `getDiagnosisStatus(diagnosisId)`. */
export interface DiagnosisStarted extends Rec {
  diagnosisId?: string;
}
