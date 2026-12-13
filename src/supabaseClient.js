import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseAnonKey === 'your_actual_anon_key_here') {
  console.error('Supabase configuration is invalid! Please update your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Վերբեռնում է նկարը: Այս տարբերակը նկարը դարձնում է Base64 տող,
 * որպեսզի խուսափենք Supabase Storage-ի և .env բանալիների հետ կապված սխալներից:
 */
export async function uploadImage(file) {
  // Հեռացրել ենք բանալիների ստուգումը այստեղ, որպեսզի Base64 տարբերակը միշտ աշխատի
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      console.log('Նկարը հաջողությամբ փոխակերպվեց Base64-ի');
      resolve(reader.result);
    };
    
    reader.onerror = (error) => {
      console.error('FileReader սխալ:', error);
      reject(new Error('Չհաջողվեց կարդալ նկարը:'));
    };

    // Ստուգում ենք, որ ֆայլը նկար լինի
    const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|heic|heif)$/i.test(file.name);
    if (!isImage) {
      return reject(new Error('Ընտրված ֆայլը նկար չէ:'));
    }

    // Եթե ֆայլը շատ մեծ է (> 3MB), զգուշացնում ենք
    if (file.size > 3 * 1024 * 1024) {
      console.warn('Նկարը մեծ է 3MB-ից, Base64-ով պահելը կարող է դանդաղեցնել բազան:');
    }

    reader.readAsDataURL(file);
  });
}