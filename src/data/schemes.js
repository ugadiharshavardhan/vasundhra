// Purchase-plan terms from the supplied VDR brochure.
export const SCHEMES = [
  {
    "id": "scheme-vajram",
    "title": "VAJRAM Plan",
    "slug": "vajram",
    "tagline": "The art of saving, the joy of wearing.",
    "badge": "Monthly purchase plan",
    "description": "Make ten monthly payments from ₹5,000. At 300 days, receive a loyalty reward equal to one monthly payment towards gold or diamond jewellery at prevailing market rates.",
    "duration_months": 10,
    "monthly_amount": "₹5,000 per month onwards",
    "bonus_benefit": "One monthly payment as a loyalty reward at maturity",
    "features": [
      "10 monthly payments; maturity at 300 days",
      "Up to 180 days: no loyalty benefit",
      "181–240 days: 60% of one monthly payment",
      "241–299 days: 80% of one monthly payment",
      "300 days and above: 100% of one monthly payment"
    ],
    "terms_summary": "Purchase between days 301 and 365. Three consecutive missed monthly payments cancel the plan. Refunds of amounts paid, excluding benefits, are at Vasundhara’s discretion on written request.",
    "image": "",
    "enquiry_button_label": "Enquire about this plan",
    "sort_order": 1,
    "is_active": true
  },
  {
    "id": "scheme-v-one",
    "title": "V-ONE Plan",
    "slug": "v-one",
    "tagline": "One payment. Infinite possibilities.",
    "badge": "Single advance purchase plan",
    "description": "Make a single advance payment of ₹50,000 or more and lock the 22K gold rate on the date of enrolment. At 300 days, receive a wastage waiver of up to 14% on eligible jewellery.",
    "duration_months": 10,
    "monthly_amount": "₹50,000 single advance onwards",
    "bonus_benefit": "Up to 14% wastage waiver at maturity",
    "features": [
      "One advance payment; 22K gold rate locked at enrolment",
      "Up to 180 days: no wastage waiver",
      "181–240 days: up to 6% wastage waiver",
      "241–290 days: up to 8% wastage waiver",
      "300 days and above: up to 14% wastage waiver"
    ],
    "terms_summary": "Purchase between days 301 and 365. The waiver is limited to the eligible gold weight blocked at enrolment and cannot exceed the wastage applicable to the jewellery chosen. Contact the team for eligibility on days 291–299.",
    "image": "",
    "enquiry_button_label": "Enquire about this plan",
    "sort_order": 2,
    "is_active": true
  }
];
