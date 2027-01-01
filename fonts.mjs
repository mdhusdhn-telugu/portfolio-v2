import {copyFileSync} from 'node:fs'
for(const [name,weight] of [['caveat',600],['fraunces',600],['dm-sans',400],['dm-sans',600]]){
 const folder='node_modules/@fontsource/'+name
 copyFileSync(folder+'/files/'+name+'-latin-'+weight+'-normal.woff2','dist/'+name+weight+'.woff2')
 copyFileSync(folder+'/LICENSE','dist/'+name+'-license.txt')
}
