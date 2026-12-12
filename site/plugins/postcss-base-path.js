module.exports = {
  postcssPlugin: 'postcss-base-path',
  Once(root) {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
    root.walkDecls((decl) => {
      decl.value = decl.value.replace(/url\((['"]?)\/(?!\/)/g, `url($1${basePath}/`);
    });
  },
};
