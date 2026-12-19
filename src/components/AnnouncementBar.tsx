import React from 'react';
import { Leaf, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCms } from '../cms/CmsProvider';
import { CmsA, InlineText } from '../cms/components';

export const AnnouncementBar: React.FC = () => {
  const cms = useCms();
  const { applyCoupon } = useCart();
  const code = cms.t('global.announcement.promo_code').trim();
  const links = cms.get('global.announcement.links');

  return (
    <aside
      aria-label={cms.t('global.announcement.aria')}
      className="bg-amber-50/90 text-[#18181B] text-xs py-2 px-3 sm:px-6 lg:px-10 xl:px-12 border-b border-amber-200/70"
    >
      <div className="w-full flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#18181B] flex-1 justify-between sm:justify-start min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <Leaf className="w-3.5 h-3.5 text-[#B45309] fill-[#F7D046] shrink-0" />
            <span className="text-[#18181B] font-semibold text-[10.5px] xs:text-[11px] sm:text-xs truncate">
              {cms.t('global.announcement.message').split('|').map((part, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span className="text-amber-300 mx-1">|</span>}
                  <InlineText text={part.trim()} strongClass="font-extrabold text-[#B45309]" />
                </React.Fragment>
              ))}
            </span>
          </div>
          {code && (
            <button
              type="button"
              onClick={() => void applyCoupon(code)}
              className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-[#F7D046] text-[#18181B] border border-[#ECC024]/70 font-mono font-bold text-[11px] hover:bg-[#ECC024] hover:scale-105 transition-all shadow-2xs ml-1 cursor-pointer"
              title={cms.t('global.announcement.promo_code_title', { code })}
            >
              {code}
            </button>
          )}
        </div>

        <div className="sm:hidden text-[#18181B] shrink-0">
          <ChevronRight className="w-3.5 h-3.5" />
        </div>

        {links.length > 0 && (
          <div className="hidden sm:flex items-center gap-4 sm:gap-6 text-slate-600 text-xs font-semibold">
            {links.map((l, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="w-1 h-1 rounded-full bg-amber-300" />}
                <CmsA link={l.href} className="hover:text-[#B45309] transition-colors">{l.label}</CmsA>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
