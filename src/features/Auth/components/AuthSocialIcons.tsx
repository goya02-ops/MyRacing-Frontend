import React from 'react';
import { RiGoogleFill, RiFacebookFill, RiGithubFill, RiLinkedinFill } from '@remixicon/react';

const SocialIcon = ({
  icon: Icon,
  label,
}: {
  icon: React.ElementType;
  label: string;
}) => (
  <a
    href="#"
    aria-label={label}
    className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-700/50 text-gray-400 transition-colors hover:border-[#F6BB20]/60 hover:text-[#F6BB20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20]"
  >
    <Icon className="h-5 w-5" aria-hidden="true" />
  </a>
);

export const AuthSocialIcons = () => (
  <div className="my-2 flex gap-4">
    <SocialIcon icon={RiGoogleFill} label="Continuar con Google" />
    <SocialIcon icon={RiFacebookFill} label="Continuar con Facebook" />
    <SocialIcon icon={RiGithubFill} label="Continuar con GitHub" />
    <SocialIcon icon={RiLinkedinFill} label="Continuar con LinkedIn" />
  </div>
);