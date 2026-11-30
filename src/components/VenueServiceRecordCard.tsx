import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { PublicSupportVenue } from '../data/asylumProvisionVenues';

export const VenuePinIcon: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  className?: string;
}> = ({ size = 'md', selected = false, className = '' }) => {
  const dims =
    size === 'sm'
      ? { width: 15, height: 19 }
      : size === 'lg'
        ? { width: 28, height: 35 }
        : { width: 24, height: 30 };

  return (
    <svg
      width={dims.width}
      height={dims.height}
      viewBox="0 0 24 30"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12C1.5 19.3 10.6 27.3 11.6 28.2C11.83 28.4 12.17 28.4 12.4 28.2C13.4 27.3 22.5 19.3 22.5 12C22.5 6.2 17.8 1.5 12 1.5Z"
        fill={selected ? '#b45309' : '#d97706'}
        stroke={selected ? '#0f172a' : '#ffffff'}
        strokeWidth={selected ? 2.4 : 2.1}
      />
      <circle cx="12" cy="11.5" r="3.6" fill="#ffffff" />
    </svg>
  );
};

export interface VenueServiceRecordCardProps {
  venue: PublicSupportVenue;
  onClose: () => void;
}

export const VenueServiceRecordCard: React.FC<VenueServiceRecordCardProps> = ({
  venue,
  onClose,
}) => {
  const fields: Array<{ label: string; value: string }> = [
    { label: 'Provider', value: venue.provider },
    { label: 'Offer', value: venue.offer },
    { label: 'Age range', value: venue.ageRange },
    { label: 'Eligibility', value: venue.eligibility },
    { label: 'Referral route', value: venue.referralRoute },
    { label: 'Public address', value: venue.publicAddress },
  ];

  return (
    <section
      aria-label={`Service record for ${venue.name}`}
      className="rounded-lg border border-amber-300/80 bg-amber-50/40 p-3 space-y-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <VenuePinIcon size="sm" selected className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10.5px] font-semibold text-amber-900">
              Verified public service venue
            </div>
            <h2 className="text-sm font-bold text-slate-900 leading-snug">
              {venue.name}
            </h2>
            <p className="text-[11px] text-slate-500">
              {venue.wardName} ward · {venue.district} district
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close service record"
          className="rounded-md p-1 text-slate-500 transition-colors hover:bg-amber-100/80 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700 cursor-pointer shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <dl className="divide-y divide-amber-200/60 border-y border-amber-200/70 text-[11.5px]">
        {fields.map((field) => {
          const isToConfirm = field.value === 'To confirm';
          return (
            <div key={field.label} className="py-1.5 space-y-0.5">
              <dt className="text-[10.5px] font-semibold text-slate-600">{field.label}</dt>
              <dd
                className={
                  isToConfirm
                    ? 'font-medium text-amber-900'
                    : 'leading-snug text-slate-800'
                }
              >
                {field.value}
              </dd>
            </div>
          );
        })}
      </dl>

      <a
        href={venue.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-between gap-2 rounded-lg border border-teal-700/25 bg-white px-3 py-2 text-xs font-semibold text-teal-900 transition-colors hover:bg-teal-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        <span className="truncate">{venue.sourceLabel}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-800" aria-hidden="true" />
      </a>
    </section>
  );
};
