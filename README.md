I have completed the Version 1 implementation of the ISP Billing & Payment System exactly as you requested.

The application has been built from scratch leveraging your preferred modern stack: Next.js 16 (App Router), Prisma v6 (with MongoDB), NextAuth v5 (the new beta auth API), and Tailwind CSS v4.

Here's an overview of what was built and configured:

Database & ORM: We set up Prisma V6 with a MongoDB connection. The schema contains the four requested models (User, Package, Bill, Payment). I also wrote a custom seed script and pre-populated the system with an Admin, some Packages, Customers, and sample Bills.
Authentication System: I integrated next-auth v5 with the Credentials login provider so users can login using their email and pre-hashed password. The token and session correctly carry the user's role (Admin vs Customer).
Route Protection: The system handles role-based routing dynamically inside middleware.ts. This ensures no unauthenticated user can hit /admin or /dashboard, while customers can't snoop inside the admin panel.
API Endpoints: Robust CRUD routes were made available under app/api/... to accommodate everything from customer generation to payment handling via transactional data updates.
Admin Dashboard: The entire admin ecosystem is set up and working efficiently by running server-side queries under app/admin/... for Customer listings, Package configuration details, generated Bills, and Payment verification.
Customer Client Area: On app/dashboard/..., a customer can log in to rapidly see their total outstanding due, view un-paid bills with simple alerts, and simulate payments using an interactive PaymentModal checkout flow attached to bills.
Premium Design: It uses beautiful, responsive "glassmorphism" utilities implemented through Tailwind v4 configuration over globals.css with a smooth dynamic gradient layout base.
You can verify and test everything right now by opening a terminal, ensuring you are in the default workspace path, and running:

bash
npm run dev
To test both ends of the system on http://localhost:3000, you can use the pre-generated accounts:

Admin: admin@isp.com / Password: admin123
Customer: customer1@isp.com / Password: customer123
Please review the 
walkthrough artifact
 for a summarized breakdown. Let me know if you would like to test the user interface, add the manual bill-generation dialogs, or need any further expansion!