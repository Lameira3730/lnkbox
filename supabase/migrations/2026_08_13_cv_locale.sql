-- Add the locale used to format and edit CV content.

alter table public.profiles
  add column if not exists cv_locale text;

update public.profiles
set cv_locale = 'pt'
where cv_locale is null
  or cv_locale not in ('pt', 'en', 'es', 'fr', 'de');

alter table public.profiles
  alter column cv_locale set default 'pt',
  alter column cv_locale set not null;

alter table public.profiles
  drop constraint if exists profiles_cv_locale_check;

alter table public.profiles
  add constraint profiles_cv_locale_check
  check (cv_locale in ('pt', 'en', 'es', 'fr', 'de'));
