interface ElementConfig {
  scaleType?: 'zoomIn' | 'zoomOut';
  vertical?: 'top' | 'topScale' | 'middle' | 'bottom';
  horizontal?: 'left' | 'leftScale' | 'center' | 'right' | 'fixedRight';
  top: number;
  left: number;
  width: number;
  height: number;
}

const fontSize: number = 100; // 假设fontSize为100，如果不同请调整

const elementScaleByLayout = (element: HTMLElement, config: ElementConfig): void => {
  // 根据设计稿的宽度和用户设备的尺寸，根据比例求出实际视口的高度
  // 设备宽度 / 设备高度 =  设计稿宽度（1080） / 自适应的视口高度(满屏)
  const realheight =
    (1080 * document.documentElement.clientHeight) /
    document.documentElement.clientWidth;

  // 计算实际的视口和设计稿的视口的比例
  // 如果大于1，则说明实际视口高度大于设计稿视口高度，即页面缩放比变大，空间充足
  // 如果小于1，则说明实际视口高度小于设计稿视口高度，即页面缩放比变小，空间不足
  const windowHeightRatio = realheight / 1920;
  console.log(windowHeightRatio);

  // 获得元素的缩放类型
  // zoomIn：元素在空间竞争时处于强势，空间变大，则元素根据缩放比例变大，空间变小，则元素保持不变
  // zoomOut：元素在空间竞争时处于弱势，空间变大，则元素保持不变，空间变小，则元素根据缩放比例变小
  const scaleType = config?.scaleType;
  // 元素缩放比
  let scale = 1;

  switch (scaleType) {
    case "zoomIn":
      scale = windowHeightRatio >= 1 ? windowHeightRatio : 1;

      break;
    case "zoomOut":
      scale = windowHeightRatio >= 1 ? 1 : windowHeightRatio;
      break;
  }
  // console.log({ windowHeightRatio, scale });
  // 因为缩放后，元素的宽度和高度都会变化，不处理的话，元素会出现偏移
  // 为了让他四边的吸附距离不变，所以需要重新计算元素的位置
  let realTop = 0;
  switch (config?.vertical) {
    case "top":
      realTop = config.height * 0.5 * scale - config.height * 0.5 + config.top;
      break;
    case "topScale":
      realTop = (config.top + config.height / 2) * scale - config.height / 2;
      break;
    case "middle":
      // 缩放前后，元素高度的一半加上元素顶部的距离 在不同的设备高度下，比值相等
      // (config.height * 0.5 + config.top ) / baseHight = (config.height * 0.5 * scale + realTop) / realheight
      realTop =
        (realheight / 1920) * (config.height * 0.5 + config.top) -
        config.height * 0.5 * scale;
      break;
    case "bottom":
      // 设计稿中的元素中心点离底部的距离 = 实际缩放后元素的中心点到底部的距离
      // 1920 - baseTop - baseHeight * 0.5 = realheight - realTop - baseHeight * 0.5 * scale
      realTop =
        realheight -
        1920 +
        config.top +
        config.height * 0.5 -
        config.height * 0.5 * scale;
      break;
  }

  let realLeft = 0;
  switch (config?.horizontal) {
    case "left":
      // 原left值加上缩放后的间距
      realLeft = config.width * 0.5 * scale - config.width * 0.5 + config.left;
      break;
    case "leftScale":
      realLeft = (config.left + config.width / 2) * scale - config.width / 2;
      break;
    case "center":
      // config.left - 1080 * 0.5 = realLeft  - 1080 * 0.5
      realLeft = config.left;
      break;
    case "right":
      // 1080 +  config.left + config.width * 0.5 =1080 +  realLeft + config.width * 0.5 * scale
      realLeft = config.left + config.width * 0.5 - config.width * 0.5 * scale;
      break;
    case "fixedRight":
      // 使用物理像素固定右侧的值
      const right = 1080 - config.left - config.width;
      element.style.left = '';
      // 减去物理放大的宽度
      element.style.right =
        Math.max(
          right - ((config.width * fontSize) / 2 / 100) * (1 - scale),
          0
        ) + "px";
      break;
  }

  let translateX = "";
  let translateY = "";
  if (realTop) {
    element.style.top = '0px';
    translateY = `translateY(${realTop / 100}rem)`;
  }
  if (realLeft && config?.horizontal !== "fixedRight") {
    element.style.left = '0px';
    translateX = `translateX(${realLeft / 100}rem)`;
  }

  const scaleTxt = `scale(${scale})`;
  element.style.transform = `${translateX} ${translateY} ${scaleTxt}`;
};
