if (!Array.prototype.at) Object.defineProperty(Array.prototype,'at',{value:function(i){return this[i<0?this.length+i:i]}});
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
 r=Math.min(Math.max(0,Number(r)||0),w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);
 this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this
};
