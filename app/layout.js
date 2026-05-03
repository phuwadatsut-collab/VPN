import './globals.css';

export const metadata = {
  title: 'VPN Premium - บริการ VPN คุณภาพสูง',
  description: 'บริการเช่า VPN คุณภาพสูง รองรับ V2BOX และแอพ VPN อื่นๆ เซิร์ฟเวอร์เร็ว เสถียร ปลอดภัย',
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
