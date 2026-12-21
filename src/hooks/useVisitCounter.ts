// import { useEffect, useRef } from 'react';
// import { supabase } from '@/lib/supabase';

// const DEVICE_KEY = 'hinganexus_device_id';

// /**
//  * Counts one visit per unique device. A random id is generated once and kept
//  * in the browser's localStorage; the database rejects duplicates, so the same
//  * phone or computer is only ever counted a single time.
//  */
// export function useVisitCounter() {
//   const sent = useRef(false);

//   useEffect(() => {
//     if (sent.current) return;
//     sent.current = true;

//     let deviceId = localStorage.getItem(DEVICE_KEY);
//     if (!deviceId) {
//       deviceId =
//         typeof crypto !== 'undefined' && 'randomUUID' in crypto
//           ? crypto.randomUUID()
//           : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
//       localStorage.setItem(DEVICE_KEY, deviceId);
//     }
//     supabase.from('device_visits').upsert(
//       { device_id: deviceId },
//       { onConflict: 'device_id', ignoreDuplicates: true }
//     );
//   }, []);
// }

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const DEVICE_KEY = 'hinganexus_device_id';

export function useVisitCounter() {
  useEffect(() => {
    const registerVisit = async () => {
      try {
        console.log('Visit counter: starting...');

        let deviceId = localStorage.getItem(DEVICE_KEY);

        if (!deviceId) {
          deviceId =
            typeof crypto !== 'undefined' &&
            typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `dev-${Date.now()}-${Math.random()
                  .toString(36)
                  .slice(2, 12)}`;

          localStorage.setItem(DEVICE_KEY, deviceId);
        }

        console.log('Visit counter: device ID:', deviceId);

        const { error } = await supabase
          .from('device_visits')
          .upsert(
            { device_id: deviceId },
            {
              onConflict: 'device_id',
              ignoreDuplicates: true,
            }
          );

        if (error) {
          console.error('VISIT COUNTER SUPABASE ERROR:', error);
          return;
        }

        console.log('Visit counter: successfully registered!');
      } catch (error) {
        console.error('VISIT COUNTER FAILED:', error);
      }
    };

    void registerVisit();
  }, []);
}