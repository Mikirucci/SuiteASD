/** Wire types of the REST API. Keep in sync with the backend OpenAPI contract (docs/api/openapi.yaml in the SuiteASD-backend repository). */

export const ROLES = ["ADMIN", "SEGRETERIA", "ALLENATORE", "STAFF", "ATLETA", "GENITORE"] as const;
export type Role = (typeof ROLES)[number];

export interface FieldError {
  path: string;
  message: string;
}

/** RFC 7807 problem details as served by the API (application/problem+json). */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  /** Machine readable code, e.g. "email_taken". */
  code: string;
  errors?: FieldError[];
}

export interface UserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  /** Whether the email is confirmed; until it is, the API refuses invitations and published announcements. */
  emailVerified: boolean;
}

export interface SocietySummary {
  id: string;
  name: string;
}

/** Response of register, login and refresh. */
export interface SessionResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  /** Access token lifetime in seconds. */
  expiresIn: number;
  user: UserSummary;
  /** Null while no society has linked a personal account. */
  society: SocietySummary | null;
  roles: Role[];
}

/** The password (or the link) was right, but the account asks for the code of its authenticator app: no session yet. */
export interface TwoFactorChallenge {
  twoFactorRequired: true;
  /** Single use, five minutes, cancelled after five wrong codes. */
  challengeToken: string;
  expiresAt: string;
}

/** What signing in answers: the session, or the request for the second step. */
export type SignInResult = SessionResponse | TwoFactorChallenge;

export function isTwoFactorChallenge(result: SignInResult): result is TwoFactorChallenge {
  return "twoFactorRequired" in result && result.twoFactorRequired;
}

export interface TwoFactorVerifyBody {
  challengeToken: string;
  /** The six digits of the app, or a recovery code. */
  code: string;
}

export type GuardianRelation = "PADRE" | "MADRE" | "TUTORE" | "ALTRO";

/** Who a person said they are when creating their own account: it grants nothing, the role comes from the society. */
export type PersonalAccountKind = "ATLETA" | "GENITORE" | "SEGRETERIA" | "ALLENATORE" | "STAFF";

/** The account of a person who has no society yet. */
export interface RegisterAccountBody {
  kind: PersonalAccountKind;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  adultDeclaration: true;
  /** Version of the privacy notice of the operator the person saw. */
  privacyVersion: string;
  google?: GoogleCredential;
}

export interface MeResponse {
  user: UserSummary & {
    phone: string | null;
    twoFactorEnabled: boolean;
    /** True when a role in the current society (administrator, secretary) must use the second step. */
    twoFactorRequired: boolean;
    /** Until when management still works without it; null when it is not required or already on. */
    twoFactorGraceEndsAt: string | null;
  };
  /** Null while no society has linked a personal account: nothing of any society can be read yet. */
  society: (SocietySummary & { slug: string }) | null;
  /** Who the person said they are when they created the account on their own; null for the others. */
  signedUpAs: PersonalAccountKind | null;
  roles: Role[];
  permissions: string[];
  societies: Array<SocietySummary & { roles: Role[] }>;
  member: { id: string; firstName: string; lastName: string } | null;
  children: Array<{ memberId: string; firstName: string; lastName: string; relation: GuardianRelation }>;
}

export interface LoginBody {
  email: string;
  password: string;
  /** Only needed when the account belongs to several societies. */
  societyId?: string;
}

/** The client id of Google, or null while the sign-in with Google is off. */
export interface GoogleSignInSettings {
  clientId: string | null;
}

export interface GoogleLoginBody {
  idToken: string;
  /** The nonce this browser sent to Google for this attempt. */
  nonce: string;
  societyId?: string;
}

/** Proof of the email with Google, sent when signing up instead of a password. */
export interface GoogleCredential {
  idToken: string;
  nonce: string;
}

export type Sport =
  | "VOLLEY"
  | "FOOTBALL"
  | "BASKETBALL"
  | "RUGBY"
  | "SWIMMING"
  | "ATHLETICS"
  | "GYMNASTICS"
  | "DANCE"
  | "MARTIAL_ARTS"
  | "TENNIS"
  | "MULTISPORT"
  | "OTHER";

export type AthleteRange = "UP_TO_50" | "FROM_51_TO_150" | "FROM_151_TO_300" | "OVER_300";

export interface RegisterBody {
  societyName: string;
  admin: {
    email: string;
    /** Not sent with `google`. */
    password?: string;
    firstName: string;
    lastName: string;
  };
  /** The versions of the texts the person saw and accepted. */
  legal: {
    termsVersion: string;
    dpaVersion: string;
    operatorPrivacyVersion: string;
    specificClausesApproved: true;
  };
  google?: GoogleCredential;
  /** What the society tells about itself, to understand who uses the product. */
  profile?: {
    sport: Sport;
    legalForm: "ASD" | "SSD" | "APS" | "OTHER";
    athletes: AthleteRange;
  };
}
