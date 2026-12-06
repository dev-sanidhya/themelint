# themelint

ThemeLint - review Shopify Liquid and WordPress PHP

Paste theme files. ThemeLint flags images that hurt speed and layout, deprecated Liquid, blocking scripts, and in PHP unescaped output, SQL built from strings, missing nonces and legacy functions.

Store and site themes go wrong in predictable ways. Paste Shopify Liquid or WordPress PHP files (separate them with a line like // FILE: sections/product.liquid) and ThemeLint finds the issues that cost speed and security: images without lazy loading or dimensions, the deprecated img_url filter and include tag, blocking scripts, user input echoed without escaping, SQL concatenated into $wpdb queries, forms handled without a nonce check, query_posts and eval. Each finding has the file, line and fix. Runs in your browser.

## Run it

Open `index.html` in a browser. No build step, no server, no dependencies.

## Test it

```
node test.js
```
