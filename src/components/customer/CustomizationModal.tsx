import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Check } from 'lucide-react';
import type { MenuItem, SelectedCustomization } from '../../types';
import { getLocalizedText, formatCurrency } from '../../i18n/utils';

interface CustomizationModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (
    item: MenuItem,
    selectedCustomizations: SelectedCustomization[],
    cookingInstructions?: string
  ) => void;
}

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;

  // Hooks must ALWAYS be called unconditionally at top of component
  const [selectedOptions, setSelectedOptions] = useState<SelectedCustomization[]>([]);
  const [cookingInstructions, setCookingInstructions] = useState('');

  // Re-sync options when item opens or changes
  React.useEffect(() => {
    if (!item || !item.customizations) {
      setSelectedOptions([]);
      return;
    }
    const initial: SelectedCustomization[] = [];
    item.customizations.forEach((c) => {
      const defaultOpt = c.options.find((o) => o.is_default) || c.options[0];
      if (defaultOpt) {
        initial.push({
          customization_id: c.id,
          customization_name: getLocalizedText(c.name, currentLang),
          option_id: defaultOpt.id,
          option_name: getLocalizedText(defaultOpt.name, currentLang),
          extra_price: defaultOpt.extra_price,
        });
      }
    });
    setSelectedOptions(initial);
    setCookingInstructions('');
  }, [item, isOpen, currentLang]);

  if (!isOpen || !item) return null;

  const handleSingleSelect = (
    customizationId: string,
    customizationName: string,
    optionId: string,
    optionName: string,
    extraPrice: number
  ) => {
    setSelectedOptions((prev) => {
      const filtered = prev.filter((p) => p.customization_id !== customizationId);
      return [
        ...filtered,
        {
          customization_id: customizationId,
          customization_name: customizationName,
          option_id: optionId,
          option_name: optionName,
          extra_price: extraPrice,
        },
      ];
    });
  };

  const handleMultipleToggle = (
    customizationId: string,
    customizationName: string,
    optionId: string,
    optionName: string,
    extraPrice: number
  ) => {
    setSelectedOptions((prev) => {
      const exists = prev.some((p) => p.option_id === optionId);
      if (exists) {
        return prev.filter((p) => p.option_id !== optionId);
      }
      return [
        ...prev,
        {
          customization_id: customizationId,
          customization_name: customizationName,
          option_id: optionId,
          option_name: optionName,
          extra_price: extraPrice,
        },
      ];
    });
  };

  const basePrice = item.discounted_price ?? item.price;
  const extraTotal = selectedOptions.reduce((acc, curr) => acc + curr.extra_price, 0);
  const finalUnitPrice = basePrice + extraTotal;

  const handleSave = () => {
    onConfirm(item, selectedOptions, cookingInstructions.trim() || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-gold/30">
        {/* Header */}
        <div className="p-4 border-b border-cream-400 flex items-center justify-between bg-cream-100">
          <div>
            <h2 className="font-bold text-lg text-forest-900 leading-tight">
              {getLocalizedText(item.name, currentLang)}
            </h2>
            <span className="text-xs text-charcoal/60">{t('customization.title')}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-cream-300 text-charcoal/70 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Customization Groups */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">
          {item.customizations?.map((c) => {
            const groupName = getLocalizedText(c.name, currentLang);
            const isSingle = c.type === 'SINGLE';

            return (
              <div key={c.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-forest-900">{groupName}</h4>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-cream-300 text-charcoal/70">
                    {c.is_required ? t('customization.required') : t('customization.optional')}
                  </span>
                </div>

                <div className="space-y-2">
                  {c.options.map((opt) => {
                    const optName = getLocalizedText(opt.name, currentLang);
                    const isSelected = selectedOptions.some((s) => s.option_id === opt.id);

                    return (
                      <div
                        key={opt.id}
                        onClick={() =>
                          isSingle
                            ? handleSingleSelect(c.id, groupName, opt.id, optName, opt.extra_price)
                            : handleMultipleToggle(c.id, groupName, opt.id, optName, opt.extra_price)
                        }
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'border-forest-700 bg-forest-50 shadow-sm'
                            : 'border-cream-400/80 hover:bg-cream-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-4 h-4 rounded-${isSingle ? 'full' : 'md'} border flex items-center justify-center ${
                              isSelected
                                ? 'bg-forest-800 border-forest-800 text-white'
                                : 'border-charcoal/30'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className="text-sm font-medium text-charcoal">{optName}</span>
                        </div>
                        {opt.extra_price > 0 && (
                          <span className="text-xs font-semibold text-forest-700">
                            +{formatCurrency(opt.extra_price)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Cooking Instructions Field */}
          <div className="space-y-2 pt-2 border-t border-cream-400/60">
            <label className="block text-xs font-semibold text-forest-900">
              {t('customization.special_instructions')}
            </label>
            <textarea
              rows={2}
              value={cookingInstructions}
              onChange={(e) => setCookingInstructions(e.target.value)}
              placeholder={t('customization.instructions_placeholder')}
              className="w-full text-xs p-3 rounded-xl border border-cream-400 bg-cream-50 focus:bg-white focus:outline-none focus:border-forest-600 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Footer / Add to Cart Button */}
        <div className="p-4 border-t border-cream-400 bg-cream-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-charcoal/60 block">Unit Total</span>
            <span className="font-bold text-lg text-forest-900">
              {formatCurrency(finalUnitPrice)}
            </span>
          </div>
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-bold text-sm shadow-md transition-all active:scale-95"
          >
            {t('customization.add_to_cart', { amount: formatCurrency(finalUnitPrice) })}
          </button>
        </div>
      </div>
    </div>
  );
};
