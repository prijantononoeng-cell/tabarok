/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MessageSquare } from 'lucide-react';

interface WhatsAppButtonProps {
  phoneNumber: string; // Dynamic phone number from app settings (e.g. 628123456789)
}

export default function WhatsAppButton({ phoneNumber }: WhatsAppButtonProps) {
  // Pre-filled URL message as requested by user:
  // "Assalamu'alaikum Admin Jamaah Tabarok, saya ingin bertanya mengenai donasi dan tabungan wisata religi."
  const defaultMessage = "Assalamu'alaikum Admin Jamaah Tabarok, saya ingin bertanya mengenai donasi dan tabungan wisata religi.";
  
  // Format the phone number to be suitable for WA API
  const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      referrerPolicy="no-referrer"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full p-4 shadow-2xl flex items-center gap-2 group transition-all hover:scale-105 active:scale-95 duration-300 border border-emerald-500/15"
      id="floating-whatsapp-trigger"
    >
      <MessageSquare className="w-6 h-6 animate-pulse" />
      
      {/* Sliding descriptive text on hover */}
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-bold whitespace-nowrap">
        Hubungi Admin WA
      </span>
    </a>
  );
}
