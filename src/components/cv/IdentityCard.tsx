import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { CvData } from "@/types/database";
import { accessibleLinkColor } from "@/lib/color";

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

interface IdentityCardProps {
  cv: CvData;
  name: string;
  accent: string;
}

export function IdentityCard({
  cv,
  name,
  accent,
}: IdentityCardProps) {
  const { headline, photoUrl, location, email, phone, website } = cv.profile;
  const hasContacts = Boolean(location || email || phone || website);

  return (
    <header className="rounded-md border border-stone-200 bg-white px-6 py-6 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-col gap-5">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            referrerPolicy="no-referrer"
            className="h-24 w-24 rounded-sm border border-stone-200 object-cover dark:border-stone-700"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-sm border border-stone-200 bg-stone-50 font-serif text-3xl text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400">
            {initials(name)}
          </div>
        )}

        <div className="min-w-0">
          <h1 className="font-serif text-2xl leading-tight text-stone-900 dark:text-stone-100">
            {name}
          </h1>
          {headline && (
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {headline}
            </p>
          )}
        </div>

        {hasContacts && (
          <div className="border-t border-stone-200 pt-4 dark:border-stone-800">
            <ul className="flex flex-col gap-2">
              {location && (
                <li className="flex items-start gap-2 font-mono text-xs text-stone-600 dark:text-stone-400">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400 dark:text-stone-500"
                    aria-hidden
                  />
                  <span className="min-w-0 break-words">{location}</span>
                </li>
              )}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="flex items-start gap-2 font-mono text-xs text-stone-600 hover:underline dark:text-stone-400"
                  >
                    <Mail
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400 dark:text-stone-500"
                      aria-hidden
                    />
                    <span className="min-w-0 break-words">{email}</span>
                  </a>
                </li>
              )}
              {phone && (
                <li>
                  <a
                    href={`tel:${phone}`}
                    className="flex items-start gap-2 font-mono text-xs text-stone-600 hover:underline dark:text-stone-400"
                  >
                    <Phone
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400 dark:text-stone-500"
                      aria-hidden
                    />
                    {phone}
                  </a>
                </li>
              )}
              {website && (
                <li>
                  <a
                    href={
                      website.startsWith("http")
                        ? website
                        : `https://${website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2 font-mono text-xs hover:underline"
                    style={{ color: accent }}
                  >
                    <Globe
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400 dark:text-stone-500"
                      aria-hidden
                    />
                    <span className="min-w-0 break-words">
                      {website.replace(/^https?:\/\//, "")}
                    </span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
