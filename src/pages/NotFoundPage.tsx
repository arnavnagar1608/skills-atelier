import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ErrorView } from '../components/ErrorView';
import { siteConfig } from '../config/site.config';

interface NotFoundPageProps {
  missingSlug?: string;
}

export function NotFoundPage({ missingSlug }: NotFoundPageProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = `404 — ${siteConfig.brand.documentTitleSuffix}`;
  }, []);

  return (
    <ErrorView
      eyebrow={siteConfig.errors.notFoundEyebrow}
      codeTag={siteConfig.errors.notFoundCodeTag}
      title={
        missingSlug
          ? `No published skill matches "${missingSlug}".`
          : siteConfig.errors.notFoundTitle
      }
      description={
        missingSlug
          ? siteConfig.errors.notFoundMissingSkillBody
          : siteConfig.errors.notFoundBody
      }
      detailLabel={`${siteConfig.errors.requestedPathLabel} ${pathname}`}
    />
  );
}
