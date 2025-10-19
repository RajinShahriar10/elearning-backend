require('dotenv').config();
const mongoose = require('mongoose');
const School = require('../models/School');

const bangladeshSchools = [
  // Dhaka Division - Dhaka District
  { name: 'Notre Dame College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Dhaka College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Viqarunnisa Noon School and College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Holy Cross College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Adamjee Cantonment College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Rajuk Uttara Model College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Ideal School and College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Motijheel Model High School', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Scholastica School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Sunbeams School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Dhaka Residential Model College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Mirpur Cantonment Public School and College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Shaheed Bir Uttam Lt. Anwar Girls College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Cambrian School and College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Milestone College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'St. Joseph Higher Secondary School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Dhaka City College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Bangladesh Mohila Samity Girls High School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Siddheswari Girls High School', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Willes Little Flower School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Monipur High School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Udayan Higher Secondary School', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  { name: 'Dhanmondi Government Boys High School', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Azimpur Girls School and College', district: 'Dhaka', division: 'Dhaka', type: 'Government' },
  { name: 'Dhaka Commerce College', district: 'Dhaka', division: 'Dhaka', type: 'Private' },
  
  // Dhaka Division - Gazipur District
  { name: 'Gazipur Cantonment Public School and College', district: 'Gazipur', division: 'Dhaka', type: 'Government' },
  { name: 'Joydebpur Government High School', district: 'Gazipur', division: 'Dhaka', type: 'Government' },
  { name: 'Shaheed Smriti Adarsha High School', district: 'Gazipur', division: 'Dhaka', type: 'Government' },
  { name: 'Gazipur Government Girls High School', district: 'Gazipur', division: 'Dhaka', type: 'Government' },
  { name: 'Tongi Government College', district: 'Gazipur', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Tangail District
  { name: 'Mirzapur Cadet College', district: 'Tangail', division: 'Dhaka', type: 'Government' },
  { name: 'Tangail Cadet College', district: 'Tangail', division: 'Dhaka', type: 'Government' },
  { name: 'Kumudini Government College', district: 'Tangail', division: 'Dhaka', type: 'Government' },
  { name: 'Tangail Government Girls High School', district: 'Tangail', division: 'Dhaka', type: 'Government' },
  { name: 'Santosh Government High School', district: 'Tangail', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Narayanganj District
  { name: 'Narayanganj Government High School', district: 'Narayanganj', division: 'Dhaka', type: 'Government' },
  { name: 'Tolaram College', district: 'Narayanganj', division: 'Dhaka', type: 'Government' },
  { name: 'Narayanganj Ideal School', district: 'Narayanganj', division: 'Dhaka', type: 'Private' },
  { name: 'Sonargaon University College', district: 'Narayanganj', division: 'Dhaka', type: 'Private' },
  
  // Dhaka Division - Narsingdi District
  { name: 'Narsingdi Government High School', district: 'Narsingdi', division: 'Dhaka', type: 'Government' },
  { name: 'Narsingdi Government College', district: 'Narsingdi', division: 'Dhaka', type: 'Government' },
  { name: 'Madhabdi Pilot High School', district: 'Narsingdi', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Manikganj District
  { name: 'Manikganj Government High School', district: 'Manikganj', division: 'Dhaka', type: 'Government' },
  { name: 'Debendra College', district: 'Manikganj', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Munshiganj District
  { name: 'Munshiganj Government High School', district: 'Munshiganj', division: 'Dhaka', type: 'Government' },
  { name: 'Haraganga College', district: 'Munshiganj', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Faridpur District
  { name: 'Faridpur Zilla School', district: 'Faridpur', division: 'Dhaka', type: 'Government' },
  { name: 'Rajendra College', district: 'Faridpur', division: 'Dhaka', type: 'Government' },
  { name: 'Faridpur Government Girls High School', district: 'Faridpur', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Gopalganj District
  { name: 'Gopalganj Government High School', district: 'Gopalganj', division: 'Dhaka', type: 'Government' },
  { name: 'Bangabandhu Government College', district: 'Gopalganj', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Madaripur District
  { name: 'Madaripur Government High School', district: 'Madaripur', division: 'Dhaka', type: 'Government' },
  { name: 'Nazimuddin College', district: 'Madaripur', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Rajbari District
  { name: 'Rajbari Government High School', district: 'Rajbari', division: 'Dhaka', type: 'Government' },
  { name: 'Rajbari Government College', district: 'Rajbari', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Shariatpur District
  { name: 'Shariatpur Government High School', district: 'Shariatpur', division: 'Dhaka', type: 'Government' },
  { name: 'Palong Degree College', district: 'Shariatpur', division: 'Dhaka', type: 'Government' },
  
  // Dhaka Division - Kishoreganj District
  { name: 'Gurudayal Government College', district: 'Kishoreganj', division: 'Dhaka', type: 'Government' },
  { name: 'Kishoreganj Government Girls High School', district: 'Kishoreganj', division: 'Dhaka', type: 'Government' },
  { name: 'Syed Nazrul Islam College', district: 'Kishoreganj', division: 'Dhaka', type: 'Government' },
  
  // Chittagong Division - Chittagong District
  { name: 'Chittagong College', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Chittagong Cantonment Public College', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Hazi Mohammad Mohsin College', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Chittagong Government High School', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Dr. Khastagir Government Girls High School', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Chittagong Government Muslim High School', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Ispahani Public School and College', district: 'Chittagong', division: 'Chittagong', type: 'Private' },
  { name: 'Chittagong Grammar School', district: 'Chittagong', division: 'Chittagong', type: 'Private' },
  { name: 'Cadet College Faujdarhat', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Chittagong Collegiate School', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  { name: 'Government Commerce College', district: 'Chittagong', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Comilla District
  { name: 'Comilla Cadet College', district: 'Comilla', division: 'Chittagong', type: 'Government' },
  { name: 'Comilla Victoria Government College', district: 'Comilla', division: 'Chittagong', type: 'Government' },
  { name: 'Comilla Government Girls High School', district: 'Comilla', division: 'Chittagong', type: 'Government' },
  { name: 'Comilla Zilla School', district: 'Comilla', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Feni District
  { name: 'Feni Girls Cadet College', district: 'Feni', division: 'Chittagong', type: 'Government' },
  { name: 'Feni Government College', district: 'Feni', division: 'Chittagong', type: 'Government' },
  { name: 'Feni Government Pilot High School', district: 'Feni', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Brahmanbaria District
  { name: 'Brahmanbaria Government College', district: 'Brahmanbaria', division: 'Chittagong', type: 'Government' },
  { name: 'Annada Government High School', district: 'Brahmanbaria', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Noakhali District
  { name: 'Noakhali Government College', district: 'Noakhali', division: 'Chittagong', type: 'Government' },
  { name: 'Noakhali Government Girls High School', district: 'Noakhali', division: 'Chittagong', type: 'Government' },
  { name: 'Noakhali Zilla School', district: 'Noakhali', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Lakshmipur District
  { name: 'Lakshmipur Government College', district: 'Lakshmipur', division: 'Chittagong', type: 'Government' },
  { name: 'Lakshmipur Government High School', district: 'Lakshmipur', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Chandpur District
  { name: 'Chandpur Government College', district: 'Chandpur', division: 'Chittagong', type: 'Government' },
  { name: 'Chandpur Government High School', district: 'Chandpur', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Cox\'s Bazar District
  { name: 'Cox\'s Bazar Government High School', district: 'Cox\'s Bazar', division: 'Chittagong', type: 'Government' },
  { name: 'Cox\'s Bazar Government College', district: 'Cox\'s Bazar', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Rangamati District
  { name: 'Rangamati Government College', district: 'Rangamati', division: 'Chittagong', type: 'Government' },
  { name: 'Rangamati Government High School', district: 'Rangamati', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Khagrachari District
  { name: 'Khagrachari Government College', district: 'Khagrachari', division: 'Chittagong', type: 'Government' },
  { name: 'Khagrachari Government High School', district: 'Khagrachari', division: 'Chittagong', type: 'Government' },
  
  // Chittagong Division - Bandarban District
  { name: 'Bandarban Government College', district: 'Bandarban', division: 'Chittagong', type: 'Government' },
  { name: 'Bandarban Government High School', district: 'Bandarban', division: 'Chittagong', type: 'Government' },
  
  // Rajshahi Division - Rajshahi District
  { name: 'Rajshahi College', district: 'Rajshahi', division: 'Rajshahi', type: 'Government' },
  { name: 'Rajshahi Collegiate School', district: 'Rajshahi', division: 'Rajshahi', type: 'Government' },
  { name: 'Rajshahi Government Girls High School', district: 'Rajshahi', division: 'Rajshahi', type: 'Government' },
  { name: 'Government Laboratory High School', district: 'Rajshahi', division: 'Rajshahi', type: 'Government' },
  { name: 'Cantonment Public School and College Rajshahi', district: 'Rajshahi', division: 'Rajshahi', type: 'Government' },
  { name: 'Rajshahi Government City College', district: 'Rajshahi', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Pabna District
  { name: 'Pabna Cadet College', district: 'Pabna', division: 'Rajshahi', type: 'Government' },
  { name: 'Pabna Government Girls High School', district: 'Pabna', division: 'Rajshahi', type: 'Government' },
  { name: 'Edward College', district: 'Pabna', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Natore District
  { name: 'Natore Government Boys High School', district: 'Natore', division: 'Rajshahi', type: 'Government' },
  { name: 'Natore Government Girls High School', district: 'Natore', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Naogaon District
  { name: 'Naogaon Government College', district: 'Naogaon', division: 'Rajshahi', type: 'Government' },
  { name: 'Naogaon Government Girls High School', district: 'Naogaon', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Bogra District
  { name: 'Bogra Zilla School', district: 'Bogra', division: 'Rajshahi', type: 'Government' },
  { name: 'Bogra Cantonment Public School and College', district: 'Bogra', division: 'Rajshahi', type: 'Government' },
  { name: 'Government Azizul Haque College', district: 'Bogra', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Joypurhat District
  { name: 'Joypurhat Girls Cadet College', district: 'Joypurhat', division: 'Rajshahi', type: 'Government' },
  { name: 'Joypurhat Government College', district: 'Joypurhat', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Chapainawabganj District
  { name: 'Chapainawabganj Government College', district: 'Chapainawabganj', division: 'Rajshahi', type: 'Government' },
  { name: 'Chapainawabganj Government High School', district: 'Chapainawabganj', division: 'Rajshahi', type: 'Government' },
  
  // Rajshahi Division - Sirajganj District
  { name: 'Sirajganj Government College', district: 'Sirajganj', division: 'Rajshahi', type: 'Government' },
  { name: 'Sirajganj Government Girls High School', district: 'Sirajganj', division: 'Rajshahi', type: 'Government' },
  
  // Khulna Division - Khulna District
  { name: 'Khulna Zilla School', district: 'Khulna', division: 'Khulna', type: 'Government' },
  { name: 'Government Brojomohun College', district: 'Khulna', division: 'Khulna', type: 'Government' },
  { name: 'Khulna Government Girls High School', district: 'Khulna', division: 'Khulna', type: 'Government' },
  { name: 'Khulna Public College', district: 'Khulna', division: 'Khulna', type: 'Private' },
  { name: 'Khulna Collegiate Girls School', district: 'Khulna', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Jessore District
  { name: 'Jessore Zilla School', district: 'Jessore', division: 'Khulna', type: 'Government' },
  { name: 'Jessore Government City College', district: 'Jessore', division: 'Khulna', type: 'Government' },
  { name: 'Jessore Government Girls High School', district: 'Jessore', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Jhenaidah District
  { name: 'Jhenaidah Cadet College', district: 'Jhenaidah', division: 'Khulna', type: 'Government' },
  { name: 'Jhenaidah Government High School', district: 'Jhenaidah', division: 'Khulna', type: 'Government' },
  { name: 'KC College', district: 'Jhenaidah', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Satkhira District
  { name: 'Satkhira Government College', district: 'Satkhira', division: 'Khulna', type: 'Government' },
  { name: 'Satkhira Government Girls High School', district: 'Satkhira', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Bagerhat District
  { name: 'Bagerhat Government College', district: 'Bagerhat', division: 'Khulna', type: 'Government' },
  { name: 'Bagerhat Government Girls High School', district: 'Bagerhat', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Narail District
  { name: 'Narail Government Victoria College', district: 'Narail', division: 'Khulna', type: 'Government' },
  { name: 'Narail Government Girls High School', district: 'Narail', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Kushtia District
  { name: 'Kushtia Government College', district: 'Kushtia', division: 'Khulna', type: 'Government' },
  { name: 'Kushtia Government Girls High School', district: 'Kushtia', division: 'Khulna', type: 'Government' },
  { name: 'Islamic University School and College', district: 'Kushtia', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Chuadanga District
  { name: 'Chuadanga Government College', district: 'Chuadanga', division: 'Khulna', type: 'Government' },
  { name: 'Chuadanga Government Girls High School', district: 'Chuadanga', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Meherpur District
  { name: 'Meherpur Government College', district: 'Meherpur', division: 'Khulna', type: 'Government' },
  { name: 'Meherpur Government Girls High School', district: 'Meherpur', division: 'Khulna', type: 'Government' },
  
  // Khulna Division - Magura District
  { name: 'Magura Government High School', district: 'Magura', division: 'Khulna', type: 'Government' },
  { name: 'Magura Government College', district: 'Magura', division: 'Khulna', type: 'Government' },
  
  // Sylhet Division - Sylhet District
  { name: 'Sylhet Government Pilot High School', district: 'Sylhet', division: 'Sylhet', type: 'Government' },
  { name: 'MC College', district: 'Sylhet', division: 'Sylhet', type: 'Government' },
  { name: 'Sylhet Government Women College', district: 'Sylhet', division: 'Sylhet', type: 'Government' },
  { name: 'Blue Bird High School and College', district: 'Sylhet', division: 'Sylhet', type: 'Private' },
  { name: 'Scholarshome', district: 'Sylhet', division: 'Sylhet', type: 'Private' },
  { name: 'Sylhet Cadet College', district: 'Sylhet', division: 'Sylhet', type: 'Government' },
  
  // Sylhet Division - Moulvibazar District
  { name: 'Moulvibazar Government College', district: 'Moulvibazar', division: 'Sylhet', type: 'Government' },
  { name: 'Moulvibazar Government Girls High School', district: 'Moulvibazar', division: 'Sylhet', type: 'Government' },
  
  // Sylhet Division - Habiganj District
  { name: 'Habiganj Government College', district: 'Habiganj', division: 'Sylhet', type: 'Government' },
  { name: 'Habiganj Government Girls High School', district: 'Habiganj', division: 'Sylhet', type: 'Government' },
  
  // Sylhet Division - Sunamganj District
  { name: 'Sunamganj Government College', district: 'Sunamganj', division: 'Sylhet', type: 'Government' },
  { name: 'Sunamganj Government Girls High School', district: 'Sunamganj', division: 'Sylhet', type: 'Government' },
  
  // Barisal Division - Barisal District
  { name: 'Barisal Zilla School', district: 'Barisal', division: 'Barisal', type: 'Government' },
  { name: 'Barisal Government Girls High School', district: 'Barisal', division: 'Barisal', type: 'Government' },
  { name: 'Brojo Mohan College', district: 'Barisal', division: 'Barisal', type: 'Government' },
  { name: 'Government Syed Hatem Ali College', district: 'Barisal', division: 'Barisal', type: 'Government' },
  { name: 'Barisal Cadet College', district: 'Barisal', division: 'Barisal', type: 'Government' },
  
  // Barisal Division - Patuakhali District
  { name: 'Patuakhali Government College', district: 'Patuakhali', division: 'Barisal', type: 'Government' },
  { name: 'Patuakhali Government Girls High School', district: 'Patuakhali', division: 'Barisal', type: 'Government' },
  
  // Barisal Division - Barguna District
  { name: 'Barguna Government College', district: 'Barguna', division: 'Barisal', type: 'Government' },
  { name: 'Barguna Government Girls High School', district: 'Barguna', division: 'Barisal', type: 'Government' },
  
  // Barisal Division - Bhola District
  { name: 'Bhola Government College', district: 'Bhola', division: 'Barisal', type: 'Government' },
  { name: 'Bhola Government Girls High School', district: 'Bhola', division: 'Barisal', type: 'Government' },
  
  // Barisal Division - Jhalokati District
  { name: 'Jhalokati Government High School', district: 'Jhalokati', division: 'Barisal', type: 'Government' },
  { name: 'Jhalokati Government College', district: 'Jhalokati', division: 'Barisal', type: 'Government' },
  
  // Barisal Division - Pirojpur District
  { name: 'Pirojpur Government College', district: 'Pirojpur', division: 'Barisal', type: 'Government' },
  { name: 'Pirojpur Government Girls High School', district: 'Pirojpur', division: 'Barisal', type: 'Government' },
  
  // Rangpur Division - Rangpur District
  { name: 'Rangpur Zilla School', district: 'Rangpur', division: 'Rangpur', type: 'Government' },
  { name: 'Carmichael College', district: 'Rangpur', division: 'Rangpur', type: 'Government' },
  { name: 'Rangpur Government Girls High School', district: 'Rangpur', division: 'Rangpur', type: 'Government' },
  { name: 'Cantonment Public School and College Rangpur', district: 'Rangpur', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Dinajpur District
  { name: 'Dinajpur Zilla School', district: 'Dinajpur', division: 'Rangpur', type: 'Government' },
  { name: 'Dinajpur Government College', district: 'Dinajpur', division: 'Rangpur', type: 'Government' },
  { name: 'Dinajpur Government Girls High School', district: 'Dinajpur', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Thakurgaon District
  { name: 'Thakurgaon Government College', district: 'Thakurgaon', division: 'Rangpur', type: 'Government' },
  { name: 'Thakurgaon Government Girls High School', district: 'Thakurgaon', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Panchagarh District
  { name: 'Panchagarh Government College', district: 'Panchagarh', division: 'Rangpur', type: 'Government' },
  { name: 'Panchagarh Government Girls High School', district: 'Panchagarh', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Nilphamari District
  { name: 'Nilphamari Government College', district: 'Nilphamari', division: 'Rangpur', type: 'Government' },
  { name: 'Nilphamari Government Girls High School', district: 'Nilphamari', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Lalmonirhat District
  { name: 'Lalmonirhat Government College', district: 'Lalmonirhat', division: 'Rangpur', type: 'Government' },
  { name: 'Lalmonirhat Government Girls High School', district: 'Lalmonirhat', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Kurigram District
  { name: 'Kurigram Government College', district: 'Kurigram', division: 'Rangpur', type: 'Government' },
  { name: 'Kurigram Government Girls High School', district: 'Kurigram', division: 'Rangpur', type: 'Government' },
  
  // Rangpur Division - Gaibandha District
  { name: 'Gaibandha Government College', district: 'Gaibandha', division: 'Rangpur', type: 'Government' },
  { name: 'Gaibandha Government Girls High School', district: 'Gaibandha', division: 'Rangpur', type: 'Government' },
  
  // Mymensingh Division - Mymensingh District
  { name: 'Mymensingh Zilla School', district: 'Mymensingh', division: 'Mymensingh', type: 'Government' },
  { name: 'Ananda Mohan College', district: 'Mymensingh', division: 'Mymensingh', type: 'Government' },
  { name: 'Mymensingh Girls Cadet College', district: 'Mymensingh', division: 'Mymensingh', type: 'Government' },
  { name: 'Vidyamayee Government Girls High School', district: 'Mymensingh', division: 'Mymensingh', type: 'Government' },
  
  // Mymensingh Division - Jamalpur District
  { name: 'Jamalpur Government Girls High School', district: 'Jamalpur', division: 'Mymensingh', type: 'Government' },
  { name: 'Jamalpur Government College', district: 'Jamalpur', division: 'Mymensingh', type: 'Government' },
  
  // Mymensingh Division - Netrokona District
  { name: 'Netrokona Government College', district: 'Netrokona', division: 'Mymensingh', type: 'Government' },
  { name: 'Netrokona Government Girls High School', district: 'Netrokona', division: 'Mymensingh', type: 'Government' },
  
  // Mymensingh Division - Sherpur District
  { name: 'Sherpur Government College', district: 'Sherpur', division: 'Mymensingh', type: 'Government' },
  { name: 'Sherpur Government Girls High School', district: 'Sherpur', division: 'Mymensingh', type: 'Government' },
];

const seedSchools = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing schools
    await School.deleteMany({});
    console.log('Cleared existing schools');

    // Insert new schools
    await School.insertMany(bangladeshSchools);
    console.log(`${bangladeshSchools.length} schools seeded successfully`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding schools:', error);
    process.exit(1);
  }
};

seedSchools();
