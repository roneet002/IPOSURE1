-- FAQ migration: 5 naye GMP-free IPO FAQs (Hostinger phpMyAdmin me import karein)
-- Idempotent: agar question pehle se hai toh insert skip ho jaayega.
-- DB: u638110600_moneynaama (table: faqs)

INSERT INTO faqs (question, answer, sort_order, status)
SELECT q, a, o, 1 FROM (
  SELECT 'IPO ke liye demat account zaroori hai kya?' AS q,
         'Haan. Shares electronic form me allot hote hain, isliye ek demat + trading account hona zaroori hai. Apply karne se pehle account ka KYC complete hona chahiye, warna application reject ho sakti hai.' AS a,
         (SELECT COALESCE(MAX(sort_order),-1)+1 FROM faqs) AS o
  UNION ALL
  SELECT 'Cut-off price ka matlab kya hota hai?',
         'Retail investors ke liye cut-off ka matlab hai ki aap price band ke andar jo bhi final price determine ho, usi par allotment lene ko taiyaar hain. Cut-off chunne par alag se bid price bharna nahi padta.',
         (SELECT COALESCE(MAX(sort_order),-1)+2 FROM faqs)
  UNION ALL
  SELECT 'Ek application me kitna zyada apply kar sakte hain?',
         'Retail category me ek application me aam taur par ₹2,00,000 tak hi apply kar sakte hain, woh bhi lot ke multiples me. Isse zyada rakhm ke liye alag category (NII/HNI) hoti hai.',
         (SELECT COALESCE(MAX(sort_order),-1)+3 FROM faqs)
  UNION ALL
  SELECT 'IPO allotment ka basis kya hota hai?',
         'Jab demand issue se zyada ho toh allotment computerised draw ya proportionate basis par hota hai, jo SEBI ke rules ke hisaab se tay hota hai. Basis of allotment har IPO ke RHP me describe kiya jaata hai.',
         (SELECT COALESCE(MAX(sort_order),-1)+4 FROM faqs)
  UNION ALL
  SELECT 'Listing wale din shares bech sakte hain kya?',
         'Haan. Listing date par allotted shares aapke demat account me aa jaate hain aur aap unhe exchange par trade kar sakte hain. Pehle din price me kaafi volatility ho sakti hai.',
         (SELECT COALESCE(MAX(sort_order),-1)+5 FROM faqs)
) AS src
WHERE NOT EXISTS (SELECT 1 FROM faqs f WHERE f.question = src.q);
