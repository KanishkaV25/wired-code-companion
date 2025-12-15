import React, { useState } from 'react'

import leetCode from '@/assets/leetcode.png'

import { Button } from '@/components/ui/button'
import Show from '@/components/Show'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
  SelectTrigger,
} from '@/components/ui/select'
import { VALID_MODELS, type ValidModel } from './constants/valid_modals'
import { HideApiKey } from '@/components/ui/input'
import { useChromeStorage } from './hooks/useChromeStorage'

const Popup: React.FC = () => {
  const [apikey, setApikey] = React.useState<string | null>(null)
  const [model, setModel] = React.useState<ValidModel | null>(null)
  const [isLoaded, setIsLoaded] = React.useState<boolean>(false)

  const [isloading, setIsloading] = useState<boolean>(false)
  const [submitMessage, setSubmitMessage] = useState<{
    state: 'error' | 'success'
    message: string
  } | null>(null)

  const [selectedModel, setSelectedModel] = useState<ValidModel>()

  const updatestorage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      setIsloading(true)

      const { setKeyModel } = useChromeStorage()
      if (apikey && model) {
        await setKeyModel(apikey, model)
      }

      setSubmitMessage({
        state: 'success',
        message: 'API Key saved successfully',
      })
    } catch (error: any) {
      setSubmitMessage({
        state: 'error',
        message: error.message,
      })
    } finally {
      setIsloading(false)
    }
  }

  React.useEffect(() => {
    const loadChromeStorage = async () => {
      if (!chrome) return

      const { selectModel, getKeyModel } = useChromeStorage()
      const savedModel = await selectModel()
      setModel(savedModel)
      setSelectedModel(savedModel)

      if (savedModel) {
        const keyModel = await getKeyModel(savedModel)
        setApikey(keyModel?.apiKey ?? null)
      }

      setIsLoaded(true)
    }

    loadChromeStorage()
  }, [])

  const heandelModel = async (v: ValidModel) => {
    if (v) {
      const { setSelectModel, getKeyModel, selectModel } = useChromeStorage()
      setSelectModel(v)
      setModel(v)
      setSelectedModel(v)
      setApikey((await getKeyModel(await selectModel())).apiKey)
    }
  }

  return (
    <div className="relative p-4 w-[350px] bg-background">
      <Show show={isLoaded}>
        <div className="">
          <div className="w-full h-20 overflow-hidden">
            <img
              className="mx-auto h-20 w-auto"
              src={leetCode}
              width={150}
              height={150}
            />
          </div>
          <div className="text-center">
            <h1 className="font-bold text-3xl text-white">
              CodeWired <span className="text-blue-500">AI</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Learn through guided problem-solving
            </p>
          </div>
          <form
            onSubmit={(e) => updatestorage(e)}
            className="mt-10 flex flex-col gap-2 w-full"
          >
            <div className="space-y-2">
              <Select
                onValueChange={(v: ValidModel) => heandelModel(v)}
                value={selectedModel}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Gemini Model" />
                </SelectTrigger>
                <SelectContent>
                  {VALID_MODELS.map((model) => (
                    <SelectItem key={model.name} value={model.name}>
                      {model.display}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <HideApiKey
                disabled={!model}
                value={apikey ?? ''}
                onChange={(e) => setApikey(e.target.value)}
                placeholder="Enter your Gemini API Key"
              />

              {model && (
                <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950 p-2 rounded">
                  💡 <strong>Tip:</strong> Flash Lite is fastest for quick hints,
                  Flash is balanced, Pro is best for complex problems.
                </div>
              )}
            </div>

            <Button disabled={isloading} type="submit">
              {isloading ? 'Saving...' : 'Save API Key'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="small"
              onClick={async () => {
                const { clearAll } = useChromeStorage()
                await clearAll()
                setApikey('')
                setModel(null)
                setSelectedModel(undefined)
                alert('All data cleared! Please re-enter your API key.')
              }}
              className="text-xs"
            >
              🔄 Clear All Data
            </Button>

            {submitMessage && (
              <div
                className={`mt-2 text-sm ${submitMessage.state === 'success'
                  ? 'text-green-500'
                  : 'text-red-500'
                  }`}
              >
                {submitMessage.message}
              </div>
            )}
          </form>

          <div className="mt-7 text-center text-sm text-muted-foreground">
            <a
              href="https://makersuite.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-500"
            >
              Get your Gemini API key here
            </a>
          </div>
        </div>
      </Show>
    </div>
  )
}

export default Popup
