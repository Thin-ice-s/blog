const esbuild = require('esbuild');
esbuild.build({
  entryPoints: ['admin-react/src/index.jsx'],
  bundle: true,
  outfile: 'admin-react/dist/app.js',
  loader: { '.jsx': 'jsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
  jsx: 'automatic',
}).then(function(){
  console.log('Admin React app built successfully!');
}).catch(function(err){
  console.error('Build failed:', err);
  process.exit(1);
});
