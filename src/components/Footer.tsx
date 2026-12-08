import React from 'react';
import {
  facebook,
  instagram,
  twitter,
  github,
  dribbble,
} from '../assets/logosSocialMedia.ts';

type FooterProps = {
  overlay?: boolean;
};

const Footer: React.FC<Readonly<FooterProps>> = ({ overlay = false }) => {
  return (
    <footer
      className={
        overlay
          ? 'relative border-t border-white/10 bg-[#050505] text-gray-300/85 body-font sm:[@media(min-height:501px)]:absolute sm:[@media(min-height:501px)]:bottom-0 sm:[@media(min-height:501px)]:left-0 sm:[@media(min-height:501px)]:right-0 sm:[@media(min-height:501px)]:z-20 sm:[@media(min-height:501px)]:border-t-0 sm:[@media(min-height:501px)]:bg-transparent'
          : 'text-gray-400 bg-transparent body-font border-t border-gray-800/40'
      }
    >
      <div
        className={`container flex flex-col items-center px-4 sm:px-8 mx-auto max-w-7xl sm:flex-row ${
          overlay ? 'py-4 sm:py-5' : 'py-6 sm:py-8'
        }`}
      >
        <a
          href="#"
          className="text-xl font-black leading-none text-gray-200 select-none"
        >
          MyRacing<span className="text-orange-500">.</span>
        </a>
        <p
          className={`mt-3 text-center text-sm sm:ml-4 sm:pl-4 sm:border-l sm:mt-0 sm:text-left ${
            overlay
              ? 'text-gray-300/80 sm:border-white/20'
              : 'text-gray-500 sm:border-gray-700/50'
          }`}
        >
          © 2025 MyRacing Stats - Race Analytics Platform
        </p>
        <span className="inline-flex justify-center mt-4 space-x-5 sm:ml-auto sm:mt-0 sm:justify-start">
          <SocialIcon name="Facebook" />
          <SocialIcon name="Instagram" />
          <SocialIcon name="Twitter" />
          <SocialIcon name="GitHub" />
          <SocialIcon name="Dribbble" />
        </span>
      </div>
    </footer>
  );
};

const SocialIcon: React.FC<{ name: string }> = ({ name }) => {
  const getIcon = () => {
    switch (name) {
      case 'Facebook':
        return (
          <svg
            className="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path fillRule="evenodd" d={`${facebook}`} clipRule="evenodd" />
          </svg>
        );
      case 'Instagram':
        return (
          <svg
            className="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path fillRule="evenodd" d={`${instagram}`} clipRule="evenodd" />
          </svg>
        );
      case 'Twitter':
        return (
          <svg
            className="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d={`${twitter}`} />
          </svg>
        );
      case 'GitHub':
        return (
          <svg
            className="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path fillRule="evenodd" d={`${github}`} clipRule="evenodd" />
          </svg>
        );
      case 'Dribbble':
        return (
          <svg
            className="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path fillRule="evenodd" d={`${dribbble}`} clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <span className="text-gray-400">
      <span className="sr-only">{name}</span>
      {getIcon()}
    </span>
  );
};

export { Footer };
