import React from 'react';
import { useTranslation } from 'react-i18next';
import { Award, Gift } from 'lucide-react';
import type { FestivalCampaign } from '../../types';
import { getLocalizedText } from '../../i18n/utils';

interface FestivalBannerProps {
  campaign: FestivalCampaign;
}

export const FestivalBanner: React.FC<FestivalBannerProps> = ({ campaign }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;

  const title = getLocalizedText(campaign.name, currentLang);
  const description = getLocalizedText(campaign.description, currentLang);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-900/90 via-forest-900 to-amber-950 border border-gold/50 shadow-xl text-cream-100 p-4 sm:p-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(197,164,109,0.25),transparent_70%)]" />

      <div className="relative z-10 flex items-start space-x-3.5">
        <div className="p-2.5 rounded-2xl bg-gold/20 border border-gold/40 text-gold-light shrink-0">
          <Award className="w-6 h-6" />
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold text-gold uppercase tracking-wider bg-gold/15 px-2 py-0.5 rounded-full border border-gold/30 flex items-center gap-1">
              <Gift className="w-3 h-3" />
              {t('specials.festival_feast')}
            </span>
            {campaign.discount_percentage && (
              <span className="text-[10px] font-bold bg-green-700 text-white px-2 py-0.5 rounded-full">
                {campaign.discount_percentage}% OFF
              </span>
            )}
          </div>

          <h3 className="font-display font-bold text-base sm:text-lg text-cream-50 leading-tight">
            {title}
          </h3>

          <p className="text-xs text-cream-200/80 leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};
