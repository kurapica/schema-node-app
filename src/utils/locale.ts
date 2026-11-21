import { importLanguage } from 'schema-node-core'
import enUS from '../locale/enUS.json'
import zhCN from '../locale/zhCN.json'
import enUS_WS from '../locale_ws/enUS.json'
import zhCN_WS from '../locale_ws/zhCN.json'

importLanguage('zhCN', zhCN)
importLanguage('zhCN', zhCN_WS)
importLanguage('enUS', enUS)
importLanguage('enUS', enUS_WS)