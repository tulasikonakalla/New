# LensCraft Camera Store Website

A comprehensive e-commerce website for camera enthusiasts with personalized recommendations, user profiles, and modern UI design.

## 🎯 Features

### Core Functionality
- **Modern Homepage** with hero section, featured products, and newsletter signup
- **User Authentication** with email and OTP verification
- **Personalized Profile Setup** with photography preferences
- **Language Selection** with 20+ language options
- **Brand Preferences** with popular camera brands
- **Shopping Cart** functionality
- **Product Recommendations** based on user preferences
- **Responsive Design** for all devices

### User Experience
- **Aesthetic Camera Logo** with spark effects
- **Round Profile Icon** for user identification
- **Improved Hero Caption**: "Frame Your Story — Discover Photography Excellence"
- **Famous Camera Images** from Unsplash
- **Smooth Animations** and transitions
- **Real-time Notifications** for user feedback

### Technical Features
- **MySQL Database** with comprehensive schema
- **PHP Backend API** for all operations
- **AJAX Integration** for seamless user experience
- **Local Storage** backup for offline functionality
- **Session Management** with secure tokens
- **OTP System** with expiration handling

## 🚀 Quick Start

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx)
- Modern web browser

### Installation

1. **Clone/Download** the project files to your web server directory

2. **Database Setup**
   ```sql
   -- Import the database schema
   mysql -u root -p < database_schema.sql
   ```

3. **Configure Database**
   - Edit `api.php` and update database credentials:
   ```php
   $config = [
       'host' => 'localhost',
       'dbname' => 'lenscraft_store',
       'username' => 'your_username',
       'password' => 'your_password',
       'charset' => 'utf8mb4'
   ];
   ```

4. **Web Server Setup**
   - Place all files in your web server root directory
   - Ensure PHP is enabled
   - Make sure the web server can execute PHP files

5. **Access the Website**
   - Open your browser and navigate to `http://localhost/` (or your domain)
   - The homepage should load with the camera store interface

## 📁 Project Structure

```
Camera Store/
├── index.html              # Main homepage
├── profile.html            # User profile setup page
├── language.html           # Language selection page
├── brands.html             # Brand preferences page
├── styles.css              # Main stylesheet
├── script.js               # Main JavaScript functionality
├── api.php                 # Backend API endpoints
├── database_schema.sql     # MySQL database schema
└── README.md              # This file
```

## 🔧 API Endpoints

The backend provides the following API endpoints:

- `POST api.php?action=generate_otp` - Generate OTP for email verification
- `POST api.php?action=verify_otp` - Verify OTP and login user
- `POST api.php?action=save_profile` - Save user profile data
- `POST api.php?action=save_language` - Save language preference
- `POST api.php?action=save_brands` - Save brand preferences
- `GET api.php?action=get_recommendations` - Get personalized product recommendations
- `POST api.php?action=add_to_cart` - Add product to cart
- `GET api.php?action=get_cart` - Get user's cart items
- `POST api.php?action=subscribe_newsletter` - Subscribe to newsletter
- `GET api.php?action=get_featured_products` - Get featured products

## 🎨 Design Features

### Visual Elements
- **Gradient Backgrounds** with modern color schemes
- **Card-based Layout** for products and features
- **Smooth Animations** on hover and interactions
- **Responsive Grid System** for different screen sizes
- **Custom Icons** and emojis for visual appeal

### User Interface
- **Clean Typography** with Inter font family
- **Consistent Spacing** and padding throughout
- **Intuitive Navigation** with clear call-to-action buttons
- **Progress Indicators** for multi-step processes
- **Modal Dialogs** for login and profile management

## 🔐 Security Features

- **OTP-based Authentication** for secure login
- **Session Token Management** with expiration
- **SQL Injection Prevention** with prepared statements
- **Input Validation** on both client and server side
- **CORS Headers** for API security

## 📱 Responsive Design

The website is fully responsive and works on:
- **Desktop** (1200px+)
- **Tablet** (768px - 1199px)
- **Mobile** (320px - 767px)

## 🛠️ Customization

### Adding New Products
1. Insert product data into the `products` table
2. Add product features to the `product_features` table
3. Update the homepage product grid in `index.html`

### Adding New Languages
1. Add language options to `language.html`
2. Update the language selection grid
3. Add corresponding database entries

### Modifying Brand Preferences
1. Update brand categories in `brands.html`
2. Modify the `getBrandCategory()` function in `api.php`
3. Add new brands to the database

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check database credentials in `api.php`
   - Ensure MySQL service is running
   - Verify database exists and is accessible

2. **OTP Not Working**
   - Check PHP error logs
   - Verify database table `otp_verifications` exists
   - Ensure proper permissions on database

3. **Images Not Loading**
   - Check image URLs in the HTML files
   - Verify internet connection for Unsplash images
   - Consider hosting images locally for better performance

4. **JavaScript Errors**
   - Check browser console for errors
   - Ensure all files are properly linked
   - Verify API endpoints are accessible

### Debug Mode
To enable debug mode, add this to the top of `api.php`:
```php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

## 📈 Future Enhancements

- **Payment Integration** (Stripe/PayPal)
- **Order Management System**
- **Advanced Search Filters**
- **Product Reviews and Ratings**
- **Social Media Integration**
- **Multi-language Content Management**
- **Admin Dashboard**
- **Email Notifications**
- **Push Notifications**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 📞 Support

For support or questions:
- Check the troubleshooting section above
- Review the code comments for implementation details
- Test with sample data provided in the database schema

---

**Enjoy building your camera store! 📸**


