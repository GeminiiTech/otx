import { MapPin, Phone, AtSign, Mail } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import SubscribeBlock from '../components/SubscribeBlock';

export default function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
      <div className="text-center">
        <SectionHeading soft="CONTACT " strong="US" />
      </div>

      <div className="mt-12 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className="aspect-4/3 bg-gray-50 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=900&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">Our Store</h3>

          <ul className="mt-6 space-y-5 text-sm text-gray-700">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-50">
                <MapPin className="h-4 w-4" />
              </span>
              <span>
                6, Jeminatu Buraimoh Street,<br />Surulere, Lagos. Nigeria. 100011
              </span>
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-50">
                <Phone className="h-4 w-4" />
              </span>
              <a href="tel:+2349078278321" className="hover:text-brand-accent transition-colors">
                +234-907-827-8321, +234-810-856-6931
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-50">
                <AtSign className="h-4 w-4" />
              </span>
              <a href="#" className="hover:text-brand-accent transition-colors">otx_official</a>
            </li>
            <li className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-50">
                <Mail className="h-4 w-4" />
              </span>
              <a href="mailto:hello@otxstore.com" className="hover:text-brand-accent transition-colors">
                hello@otxstore.com
              </a>
            </li>
          </ul>

          <div className="mt-10 border-t border-gray-100 pt-8">
            <h4 className="text-lg font-extrabold tracking-tight">Careers at OTX</h4>
            <p className="mt-2 text-sm text-gray-500">
              Learn more about our teams and job openings.
            </p>
            <button type="button" className="mt-5 btn-ghost">Explore Jobs</button>
          </div>
        </div>
      </div>

      <div className="mt-16 border-t border-gray-100">
        <SubscribeBlock />
      </div>
    </div>
  );
}
