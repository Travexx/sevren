function prepareBag(cart, handles, colors, rows, host) {
  const variants = new Map(), ids = new Map()
  for (const row of rows) {
    const key = [row.Handle,row.Color,row.Size].join('|')
    const id = row['Shopify variant ID']
    variants.set(key, variants.has(key) ? null : row)
    if (id) ids.set(id,(ids.get(id)||0)+1)
  }
  const items = Object.entries(cart).map(([key,quantity])=>{
    const [index,size,color=0]=key.split('-')
    const handle=handles[index], shade=colors[color]
    const row=variants.get([handle,shade,size].join('|'))
    const id=row?.['Shopify variant ID']
    const template=row?.['Recorded PODpartner template']
    const ready=/^[1-9]\d*$/.test(id)&&ids.get(id)===1&&/^[1-9]\d*$/.test(template)&&row.Status==='Verified'&&Number(row.USD)===35&&Number.isSafeInteger(quantity)&&quantity>0
    return {handle,shade,size,quantity,id,template,ready}
  })
  const valid=items.length&&items.every(i=>i.ready)&&/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(host)
  return {items,url:valid?'https://'+host+'/cart/'+items.map(i=>i.id+':'+i.quantity).join(','):null}
}
